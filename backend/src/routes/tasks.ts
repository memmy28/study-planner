import { Router } from 'express'
import db from '../db.ts'
import type { Task, TaskRow } from '../types.ts'
import { isValidDate } from '../validation.ts'

const router = Router()

const toTask = (row: TaskRow): Task => ({
  id: row.id,
  title: row.title,
  subject: row.subject,
  dueDate: row.due_date,
  important: row.important === 1,
  done: row.done === 1,
  module:
    row.module_id === null
      ? null
      : { id: row.module_id, name: row.module_name!, color: row.module_color! },
  detailsId: row.details_id,
  hasDetails: row.has_details === 1,
})

const SELECT_TASKS = `
  SELECT tasks.*, module.name AS module_name, module.color AS module_color,
    note.id AS details_id,
    COALESCE(note.content LIKE '%"text":%' OR note.content LIKE '%"fileId":%', 0) AS has_details
  FROM tasks
  JOIN note ON note.task_id = tasks.id
  LEFT JOIN module ON module.id = tasks.module_id`

const insertTask = db.transaction((values: (string | number | null)[]) => {
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO tasks (user_id, study_course_id, module_id, title, subject, due_date, important)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(...values)
  db.prepare('INSERT INTO note (task_id) VALUES (?)').run(lastInsertRowid)
  return lastInsertRowid
})

// Every query also checks user_id, so users only ever reach their own tasks.
const findTask = (id: number | bigint | string, userId: number) =>
  db
    .prepare<[number | bigint | string, number], TaskRow>(
      `${SELECT_TASKS} WHERE tasks.id = ? AND tasks.user_id = ?`,
    )
    .get(id, userId)

const findStudyCourseIdOfModule = (moduleId: number, userId: number) =>
  db
    .prepare<[number, number], { study_course_id: number }>(
      `SELECT study_course_id FROM semester
       JOIN module_semester ON semester_id = semester.id
       JOIN module ON module.id = module_id
       WHERE module.id = ? AND user_id = ?`,
    )
    .get(moduleId, userId)?.study_course_id

function validate({ title, subject, dueDate, important, done }: Record<string, unknown>): string | null {
  if (typeof title !== 'string' || !title.trim()) return 'Bitte gib einen Titel ein.'
  if (typeof subject !== 'string') return 'Das Fach muss Text sein.'
  if (dueDate !== null && !isValidDate(dueDate)) return 'Das Datum ist ungültig.'
  if (typeof important !== 'boolean') return '"important" muss true oder false sein.'
  if (typeof done !== 'boolean') return '"done" muss true oder false sein.'
  return null
}

router.get('/', (req, res) => {
  const { moduleId } = req.query
  const rows = db
    .prepare<[number, number | null], TaskRow>(
      `${SELECT_TASKS}
       WHERE tasks.user_id = ? AND ${moduleId ? 'module_id' : 'study_course_id'} = ?
       ORDER BY done, due_date IS NULL, due_date, important DESC, tasks.id`,
    )
    .all(req.user.id, moduleId ? Number(moduleId) : req.user.study_course_id)
  res.json(rows.map(toTask))
})

router.post('/', (req, res) => {
  const { title, subject = '', dueDate = null, important = false, moduleId = null } = req.body ?? {}
  const error = validate({ title, subject, dueDate, important, done: false })
  if (error) return res.status(400).json({ error })

  const studyCourseId =
    moduleId === null
      ? req.user.study_course_id
      : findStudyCourseIdOfModule(Number(moduleId), req.user.id)
  if (studyCourseId === undefined) return res.status(404).json({ error: 'Modul nicht gefunden.' })
  if (studyCourseId === null) {
    return res.status(409).json({ error: 'Füge zuerst deinen Studiengang hinzu.' })
  }

  const taskId = insertTask([
    req.user.id,
    studyCourseId,
    moduleId,
    title.trim(),
    subject.trim(),
    dueDate,
    important ? 1 : 0,
  ])
  res.status(201).json(toTask(findTask(taskId, req.user.id)!))
})

router.patch('/:id', (req, res) => {
  const row = findTask(req.params.id, req.user.id)
  if (!row) return res.status(404).json({ error: 'Aufgabe nicht gefunden.' })

  const task = { ...toTask(row), ...req.body }
  const error = validate(task)
  if (error) return res.status(400).json({ error })

  db.prepare(
    'UPDATE tasks SET title = ?, subject = ?, due_date = ?, important = ?, done = ? WHERE id = ?',
  ).run(
    task.title.trim(),
    task.subject.trim(),
    task.dueDate,
    task.important ? 1 : 0,
    task.done ? 1 : 0,
    row.id,
  )
  res.json(toTask(findTask(row.id, req.user.id)!))
})

router.delete('/:id', (req, res) => {
  const { changes } = db
    .prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user.id)
  if (changes === 0) return res.status(404).json({ error: 'Aufgabe nicht gefunden.' })
  res.status(204).end()
})

export default router
