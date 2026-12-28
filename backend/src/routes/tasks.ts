import { Router } from 'express'
import db from '../db.ts'
import type { Task, TaskRow } from '../types.ts'

const router = Router()

// Turn a database row into the shape the frontend uses.
const toTask = (row: TaskRow): Task => ({
  id: row.id,
  title: row.title,
  subject: row.subject,
  dueDate: row.due_date,
  done: row.done === 1,
})

// Every query also checks user_id, so users only ever reach their own tasks.
const findTask = (id: number | bigint | string, userId: number) =>
  db.prepare<[number | bigint | string, number], TaskRow>('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, userId)

const isValidDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

// Returns an error message, or null if the task is fine to save.
function validate({ title, subject, dueDate, done }: Record<string, unknown>): string | null {
  if (typeof title !== 'string' || !title.trim()) return 'Bitte gib einen Titel ein.'
  if (typeof subject !== 'string') return 'Das Fach muss Text sein.'
  if (dueDate !== null && !isValidDate(dueDate)) return 'Das Datum ist ungültig.'
  if (typeof done !== 'boolean') return '"done" muss true oder false sein.'
  return null
}

// GET /api/tasks: list all tasks, open ones first, then by due date
router.get('/', (req, res) => {
  const rows = db
    .prepare<[number], TaskRow>('SELECT * FROM tasks WHERE user_id = ? ORDER BY done, due_date IS NULL, due_date, id')
    .all(req.user.id)
  res.json(rows.map(toTask))
})

// POST /api/tasks: create a task
router.post('/', (req, res) => {
  const { title, subject = '', dueDate = null } = req.body ?? {}
  const error = validate({ title, subject, dueDate, done: false })
  if (error) return res.status(400).json({ error })

  const { lastInsertRowid } = db
    .prepare('INSERT INTO tasks (user_id, title, subject, due_date) VALUES (?, ?, ?, ?)')
    .run(req.user.id, title.trim(), subject.trim(), dueDate)
  res.status(201).json(toTask(findTask(lastInsertRowid, req.user.id)!))
})

// PATCH /api/tasks/:id: change only the fields that were sent
router.patch('/:id', (req, res) => {
  const row = findTask(req.params.id, req.user.id)
  if (!row) return res.status(404).json({ error: 'Aufgabe nicht gefunden.' })

  const task = { ...toTask(row), ...req.body }
  const error = validate(task)
  if (error) return res.status(400).json({ error })

  db.prepare('UPDATE tasks SET title = ?, subject = ?, due_date = ?, done = ? WHERE id = ?').run(
    task.title.trim(),
    task.subject.trim(),
    task.dueDate,
    task.done ? 1 : 0,
    row.id,
  )
  res.json(toTask(findTask(row.id, req.user.id)!))
})

// DELETE /api/tasks/:id: remove a task
router.delete('/:id', (req, res) => {
  const { changes } = db
    .prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user.id)
  if (changes === 0) return res.status(404).json({ error: 'Aufgabe nicht gefunden.' })
  res.status(204).end()
})

export default router
