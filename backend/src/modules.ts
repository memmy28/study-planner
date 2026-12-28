import db from './db.ts'
import type { GradeInput, ModuleInput, ProfessorInput } from './moduleSchema.ts'
import type { GradeRow, GradingPartRow, LectureRow, ModuleRow, ProfessorRow } from './types.ts'

interface ChildRow {
  id?: number | null
  values: Record<string, string | number | null>
}

const toProfessor = (row: ProfessorRow) => ({
  id: row.id,
  name: row.name,
  mail: row.mail,
  consultationHours: row.consultation_hours,
})

export const findProfessors = (userId: number) =>
  db
    .prepare<[number], ProfessorRow>('SELECT * FROM professor WHERE user_id = ? ORDER BY name')
    .all(userId)
    .map(toProfessor)

const findProfessor = (id: number | null) => {
  const row = db
    .prepare<[number | null], ProfessorRow>('SELECT * FROM professor WHERE id = ?')
    .get(id)
  return row ? toProfessor(row) : null
}

const findGradingParts = (gradeId: number) =>
  db
    .prepare<[number], GradingPartRow>('SELECT * FROM grading_part WHERE grade_id = ? ORDER BY id')
    .all(gradeId)
    .map((row) => ({
      id: row.id,
      kind: row.kind,
      deadline: row.deadline === 1,
      date: row.date,
      startTime: row.start_time,
      endTime: row.end_time,
      room: row.room,
      partlyGrade: row.partly_grade,
      done: row.done === 1,
    }))

const findGrades = (moduleId: number) =>
  db
    .prepare<[number], GradeRow>('SELECT * FROM grade WHERE module_id = ? ORDER BY id')
    .all(moduleId)
    .map((row) => ({
      id: row.id,
      status: row.status,
      finalGrade: row.final_grade,
      parts: findGradingParts(row.id),
    }))

const findLectures = (moduleId: number) =>
  db
    .prepare<[number], LectureRow>('SELECT * FROM lecture WHERE module_id = ? ORDER BY id')
    .all(moduleId)
    .map((row) => ({
      id: row.id,
      day: row.day,
      startTime: row.start_time,
      endTime: row.end_time,
      room: row.room,
      interval: row.interval,
      additionalInformation: row.additional_information,
    }))

const findSemesterIds = (moduleId: number) =>
  db
    .prepare<[number], { semester_id: number }>(
      'SELECT semester_id FROM module_semester WHERE module_id = ?',
    )
    .all(moduleId)
    .map((row) => row.semester_id)

export const findModules = (userId: number) =>
  db
    .prepare<[number], ModuleRow>('SELECT * FROM module WHERE user_id = ? ORDER BY name, id')
    .all(userId)
    .map((row) => ({
      id: row.id,
      name: row.name,
      color: row.color,
      status: row.status,
      semesterIds: findSemesterIds(row.id),
      professor: findProfessor(row.professor_id),
      lectures: findLectures(row.id),
      grades: findGrades(row.id),
    }))

export const findModule = (userId: number, moduleId: number) =>
  findModules(userId).find(({ id }) => id === moduleId)

export function semestersShareOwnStudyCourse(userId: number, semesterIds: number[]) {
  const rows = db
    .prepare<[number, string], { study_course_id: number }>(
      `SELECT study_course_id FROM semester
       JOIN user_study_courses USING (study_course_id)
       WHERE user_id = ? AND semester.id IN (SELECT value FROM json_each(?))`,
    )
    .all(userId, JSON.stringify(semesterIds))
  return (
    rows.length === semesterIds.length && new Set(rows.map((row) => row.study_course_id)).size === 1
  )
}

// Keeps the ids of existing rows, so that other tables can safely refer to them.
function syncRows(
  table: 'lecture' | 'grade' | 'grading_part',
  parent: 'module_id' | 'grade_id',
  parentId: number,
  rows: ChildRow[],
) {
  const removedIds = new Set(
    db
      .prepare<[number], { id: number }>(`SELECT id FROM ${table} WHERE ${parent} = ?`)
      .all(parentId)
      .map((row) => row.id),
  )

  const ids = rows.map(({ id, values }) => {
    const columns = Object.keys(values)
    if (id && removedIds.delete(id)) {
      const assignments = columns.map((column) => `${column} = @${column}`).join(', ')
      db.prepare(`UPDATE ${table} SET ${assignments} WHERE id = @id`).run({ ...values, id })
      return id
    }
    const placeholders = columns.map((column) => `@${column}`).join(', ')
    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO ${table} (${parent}, ${columns.join(', ')}) VALUES (@parentId, ${placeholders})`,
      )
      .run({ ...values, parentId })
    return Number(lastInsertRowid)
  })

  for (const id of removedIds) db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id)
  return ids
}

function saveGrades(moduleId: number, grades: GradeInput[]) {
  const gradeIds = syncRows(
    'grade',
    'module_id',
    moduleId,
    grades.map(({ id, status, finalGrade }) => ({
      id,
      values: { status, final_grade: finalGrade },
    })),
  )
  grades.forEach(({ parts }, index) =>
    syncRows(
      'grading_part',
      'grade_id',
      gradeIds[index],
      parts.map((part) => ({
        id: part.id,
        values: {
          kind: part.kind,
          deadline: part.deadline ? 1 : 0,
          date: part.date,
          start_time: part.startTime,
          end_time: part.endTime,
          room: part.room,
          partly_grade: part.partlyGrade,
          done: part.done ? 1 : 0,
        },
      })),
    ),
  )
}

function saveProfessor(userId: number, { id, name, mail, consultationHours }: ProfessorInput) {
  if (id) {
    const { changes } = db
      .prepare(
        'UPDATE professor SET name = ?, mail = ?, consultation_hours = ? WHERE id = ? AND user_id = ?',
      )
      .run(name, mail, consultationHours, id, userId)
    if (changes > 0) return id
  }
  const { lastInsertRowid } = db
    .prepare('INSERT INTO professor (user_id, name, mail, consultation_hours) VALUES (?, ?, ?, ?)')
    .run(userId, name, mail, consultationHours)
  return Number(lastInsertRowid)
}

function saveModuleRow(userId: number, moduleId: number | null, input: ModuleInput) {
  const professorId = input.professor && saveProfessor(userId, input.professor)
  if (moduleId !== null) {
    db.prepare(
      'UPDATE module SET name = ?, color = ?, status = ?, professor_id = ? WHERE id = ?',
    ).run(input.name, input.color, input.status, professorId, moduleId)
    return moduleId
  }
  const { lastInsertRowid } = db
    .prepare('INSERT INTO module (user_id, name, color, status, professor_id) VALUES (?, ?, ?, ?, ?)')
    .run(userId, input.name, input.color, input.status, professorId)
  return Number(lastInsertRowid)
}

export const saveModule = db.transaction(
  (userId: number, existingId: number | null, input: ModuleInput) => {
    const moduleId = saveModuleRow(userId, existingId, input)

    db.prepare('DELETE FROM module_semester WHERE module_id = ?').run(moduleId)
    for (const semesterId of input.semesterIds) {
      db.prepare('INSERT INTO module_semester (module_id, semester_id) VALUES (?, ?)').run(
        moduleId,
        semesterId,
      )
    }

    syncRows(
      'lecture',
      'module_id',
      moduleId,
      input.lectures.map((lecture) => ({
        id: lecture.id,
        values: {
          day: lecture.day,
          start_time: lecture.startTime,
          end_time: lecture.endTime,
          room: lecture.room,
          interval: lecture.interval,
          additional_information: lecture.additionalInformation,
        },
      })),
    )
    saveGrades(moduleId, input.grades)
    return moduleId
  },
)

export const deleteModule = (userId: number, moduleId: number) =>
  db.prepare('DELETE FROM module WHERE id = ? AND user_id = ?').run(moduleId, userId).changes > 0

export const setModuleStatus = (moduleId: number, status: ModuleRow['status']) =>
  db.prepare('UPDATE module SET status = ? WHERE id = ?').run(status, moduleId)

export const setGradingPartDone = (userId: number, partId: number, done: boolean) =>
  db
    .prepare(
      `UPDATE grading_part SET done = ?
       WHERE id = ? AND grade_id IN (
         SELECT grade.id FROM grade
         JOIN module ON module.id = module_id
         WHERE user_id = ?
       )`,
    )
    .run(done ? 1 : 0, partId, userId).changes > 0

export const deleteSemesterWithModules = db.transaction((semesterId: number) => {
  db.prepare(
    `DELETE FROM module WHERE id IN (
       SELECT module_id FROM module_semester
       GROUP BY module_id
       HAVING COUNT(*) = 1 AND MAX(semester_id) = ?
     )`,
  ).run(semesterId)
  db.prepare('DELETE FROM semester WHERE id = ?').run(semesterId)
})
