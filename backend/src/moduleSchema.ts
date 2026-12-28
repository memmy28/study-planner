import { z } from 'zod'
import { isValidDate } from './validation.ts'

const POSSIBLE_GRADES = [1.0, 1.3, 1.7, 2.0, 2.3, 2.7, 3.0, 3.3, 3.7, 4.0, 5.0]

const id = z.number().int().nullish()
const text = z.string().trim()
const time = (error: string) => z.string({ error }).regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error })
const gradeValue = z
  .number()
  .refine((value) => POSSIBLE_GRADES.includes(value), { error: 'Diese Note gibt es nicht.' })
  .nullable()

const professor = z.object({
  id,
  name: text.min(1, { error: 'Bitte gib den Namen des Professors ein.' }),
  mail: z.union([z.literal(''), z.email({ error: 'Die Mailadresse ist ungültig.' })]),
  consultationHours: text,
})

const gradingPart = z
  .object({
    id,
    kind: z.enum(['exam', 'presentation', 'paper', 'project', 'other'], {
      error: 'Bitte wähle die Art des Leistungsnachweises.',
    }),
    deadline: z.boolean(),
    date: z
      .string()
      .refine(isValidDate, { error: 'Das Datum des Leistungsnachweises ist ungültig.' })
      .nullable(),
    startTime: time('Die Uhrzeit des Leistungsnachweises ist ungültig.').nullable(),
    endTime: time('Die Endzeit des Leistungsnachweises ist ungültig.').nullable(),
    room: text,
    partlyGrade: gradeValue,
    done: z.boolean().default(false),
  })
  .refine(({ startTime, endTime }) => !startTime || !endTime || endTime > startTime, {
    error: 'Der Leistungsnachweis muss nach seinem Beginn enden.',
  })

const grade = z.object({
  id,
  status: z.enum(['not_finished', 'finished_but_not_graded', 'failed', 'passed'], {
    error: 'Bitte wähle den Status des Versuchs.',
  }),
  finalGrade: gradeValue,
  parts: z.array(gradingPart),
})

const lecture = z
  .object({
    id,
    day: z.enum(['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'], {
      error: 'Bitte wähle den Wochentag der Vorlesung.',
    }),
    startTime: time('Bitte gib die Startzeit der Vorlesung ein.'),
    endTime: time('Bitte gib die Endzeit der Vorlesung ein.'),
    room: text,
    interval: z.enum(['weekly', 'biweekly', 'monthly']).default('weekly'),
    additionalInformation: text,
  })
  .refine(({ startTime, endTime }) => endTime > startTime, {
    error: 'Die Vorlesung muss nach ihrem Beginn enden.',
  })

export const moduleStatusSchema = z.enum(['upcoming', 'ongoing', 'passed', 'aborted'], {
  error: 'Bitte wähle den Status des Moduls.',
})

export const moduleSchema = z.object({
  name: text.min(1, { error: 'Bitte gib einen Namen ein.' }),
  color: z.string().regex(/^#[0-9a-f]{6}$/i, { error: 'Die Farbe ist ungültig.' }),
  status: moduleStatusSchema,
  semesterIds: z
    .array(z.number().int())
    .min(1, { error: 'Bitte wähle mindestens ein Semester.' })
    .transform((ids) => [...new Set(ids)]),
  professor: professor.nullable(),
  lectures: z.array(lecture),
  grades: z.array(grade),
})

export type ModuleInput = z.infer<typeof moduleSchema>
export type ProfessorInput = z.infer<typeof professor>
export type GradeInput = z.infer<typeof grade>
