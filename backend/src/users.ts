import db from './db.ts'
import type { Semester, SemesterRow, StudyCourse, StudyCourseRow, User, UserRow } from './types.ts'

const PAST = 2
const SEMESTER_PHASE = `
  CASE
    WHEN end_date < date('now', 'localtime') THEN ${PAST}
    WHEN start_date > date('now', 'localtime') THEN 1
    ELSE 0
  END`

const findSemesters = (courseId: number): Semester[] =>
  db
    .prepare<[number], SemesterRow>(
      `SELECT * FROM semester
       WHERE study_course_id = ?
       ORDER BY
         ${SEMESTER_PHASE},
         CASE WHEN ${SEMESTER_PHASE} = ${PAST} THEN NULL ELSE start_date END,
         start_date DESC`,
    )
    .all(courseId)
    .map((row) => ({
      id: row.id,
      kind: row.kind,
      year: row.year,
      startDate: row.start_date,
      endDate: row.end_date,
    }))

const findStudyCourses = (userId: number): StudyCourse[] =>
  db
    .prepare<[number], StudyCourseRow>(
      `SELECT study_courses.* FROM study_courses
       JOIN user_study_courses ON study_course_id = study_courses.id
       WHERE user_id = ?
       ORDER BY id`,
    )
    .all(userId)
    .map((row) => ({ ...row, semesters: findSemesters(row.id) }))

export const ownsStudyCourse = (userId: number, courseId: number | string) =>
  db
    .prepare('SELECT 1 FROM user_study_courses WHERE user_id = ? AND study_course_id = ?')
    .get(userId, courseId) !== undefined

export function toUser(row: UserRow): User {
  const studyCourses = findStudyCourses(row.id)
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    displayName: row.display_name ?? row.first_name,
    picture: row.picture,
    studyCourse: studyCourses.find((course) => course.id === row.study_course_id) ?? null,
    studyCourses,
  }
}

export const getUser = (id: number) =>
  toUser(db.prepare<[number], UserRow>('SELECT * FROM users WHERE id = ?').get(id)!)
