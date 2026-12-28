import { Router } from 'express'
import db from '../db.ts'
import { deleteSemesterWithModules } from '../modules.ts'
import { getUser, ownsStudyCourse } from '../users.ts'
import { isValidDate } from '../validation.ts'

const router = Router()

function validate({ kind, year, startDate, endDate }: Record<string, unknown>): string | null {
  if (kind !== 'winter' && kind !== 'summer') return 'Bitte wähle Winter- oder Sommersemester.'
  if (!Number.isInteger(year) || Number(year) < 1000 || Number(year) > 9999) {
    return 'Das Jahr muss vier Ziffern haben.'
  }
  if (!isValidDate(startDate)) return 'Das Startdatum ist ungültig.'
  if (!isValidDate(endDate)) return 'Das Enddatum ist ungültig.'
  if (endDate <= startDate) return 'Das Enddatum muss nach dem Startdatum liegen.'
  return null
}

const ownsSemester = (userId: number, semesterId: string) =>
  db
    .prepare(
      `SELECT 1 FROM semester
       JOIN user_study_courses USING (study_course_id)
       WHERE user_id = ? AND semester.id = ?`,
    )
    .get(userId, semesterId) !== undefined

router.post('/', (req, res) => {
  const { studyCourseId, kind, year, startDate, endDate } = req.body ?? {}
  if (!Number.isInteger(studyCourseId) || !ownsStudyCourse(req.user.id, studyCourseId)) {
    return res.status(404).json({ error: 'Studiengang nicht gefunden.' })
  }
  const error = validate({ kind, year, startDate, endDate })
  if (error) return res.status(400).json({ error })

  db.prepare(
    'INSERT INTO semester (study_course_id, kind, year, start_date, end_date) VALUES (?, ?, ?, ?, ?)',
  ).run(studyCourseId, kind, year, startDate, endDate)
  res.status(201).json(getUser(req.user.id))
})

router.put('/:id', (req, res) => {
  if (!ownsSemester(req.user.id, req.params.id)) {
    return res.status(404).json({ error: 'Semester nicht gefunden.' })
  }
  const { kind, year, startDate, endDate } = req.body ?? {}
  const error = validate({ kind, year, startDate, endDate })
  if (error) return res.status(400).json({ error })

  db.prepare(
    'UPDATE semester SET kind = ?, year = ?, start_date = ?, end_date = ? WHERE id = ?',
  ).run(kind, year, startDate, endDate, req.params.id)
  res.json(getUser(req.user.id))
})

router.delete('/:id', (req, res) => {
  if (!ownsSemester(req.user.id, req.params.id)) {
    return res.status(404).json({ error: 'Semester nicht gefunden.' })
  }

  deleteSemesterWithModules(Number(req.params.id))
  res.json(getUser(req.user.id))
})

export default router
