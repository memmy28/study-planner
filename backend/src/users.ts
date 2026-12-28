import db from './db.ts'
import type { StudyCourse, User, UserRow } from './types.ts'

const findStudyCourses = (userId: number) =>
  db
    .prepare<[number], StudyCourse>(
      `SELECT study_courses.* FROM study_courses
       JOIN user_study_courses ON study_course_id = study_courses.id
       WHERE user_id = ?
       ORDER BY id`,
    )
    .all(userId)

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
