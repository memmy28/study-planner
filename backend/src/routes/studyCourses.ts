import { Router } from 'express'
import db from '../db.ts'
import { getUser, ownsStudyCourse } from '../users.ts'

const router = Router()

const isValidName = (name: unknown): name is string => typeof name === 'string' && name.trim() !== ''

const addStudyCourse = db.transaction((userId: number, name: string) => {
  const { lastInsertRowid: courseId } = db
    .prepare('INSERT INTO study_courses (name) VALUES (?)')
    .run(name)
  db.prepare('INSERT INTO user_study_courses (user_id, study_course_id) VALUES (?, ?)').run(
    userId,
    courseId,
  )

  const { changes: isFirstCourse } = db
    .prepare('UPDATE users SET study_course_id = ? WHERE id = ? AND study_course_id IS NULL')
    .run(courseId, userId)
  if (isFirstCourse) {
    db.prepare(
      'UPDATE tasks SET study_course_id = ? WHERE user_id = ? AND study_course_id IS NULL',
    ).run(courseId, userId)
  }
})

const hasSemesters = (courseId: string) =>
  db.prepare('SELECT 1 FROM semester WHERE study_course_id = ?').get(courseId) !== undefined

const deleteStudyCourse = db.transaction((userId: number, courseId: string) => {
  db.prepare(
    `UPDATE users SET study_course_id =
       (SELECT MIN(study_course_id) FROM user_study_courses
        WHERE user_id = users.id AND study_course_id <> ?)
     WHERE id = ? AND study_course_id = ?`,
  ).run(courseId, userId, courseId)
  db.prepare('DELETE FROM study_courses WHERE id = ?').run(courseId)
})

router.post('/', (req, res) => {
  const name: unknown = req.body?.name
  if (!isValidName(name)) return res.status(400).json({ error: 'Bitte gib einen Namen ein.' })

  addStudyCourse(req.user.id, name.trim())
  res.status(201).json(getUser(req.user.id))
})

router.patch('/:id', (req, res) => {
  const name: unknown = req.body?.name
  if (!isValidName(name)) return res.status(400).json({ error: 'Bitte gib einen Namen ein.' })
  if (!ownsStudyCourse(req.user.id, req.params.id)) {
    return res.status(404).json({ error: 'Studiengang nicht gefunden.' })
  }

  db.prepare('UPDATE study_courses SET name = ? WHERE id = ?').run(name.trim(), req.params.id)
  res.json(getUser(req.user.id))
})

router.post('/:id/activate', (req, res) => {
  if (!ownsStudyCourse(req.user.id, req.params.id)) {
    return res.status(404).json({ error: 'Studiengang nicht gefunden.' })
  }

  db.prepare('UPDATE users SET study_course_id = ? WHERE id = ?').run(req.params.id, req.user.id)
  res.json(getUser(req.user.id))
})

router.delete('/:id', (req, res) => {
  if (!ownsStudyCourse(req.user.id, req.params.id)) {
    return res.status(404).json({ error: 'Studiengang nicht gefunden.' })
  }
  if (hasSemesters(req.params.id)) {
    return res.status(409).json({ error: 'Lösche zuerst alle Semester dieses Studiengangs.' })
  }

  deleteStudyCourse(req.user.id, req.params.id)
  res.json(getUser(req.user.id))
})

export default router
