import type { JSONContent } from '@tiptap/core'

export interface Semester {
  id: number
  kind: 'winter' | 'summer'
  year: number
  startDate: string
  endDate: string
}

export interface StudyCourse {
  id: number
  name: string
  semesters: Semester[]
}

export type ModuleStatus = 'upcoming' | 'ongoing' | 'passed' | 'aborted'
export type GradeStatus = 'not_finished' | 'finished_but_not_graded' | 'failed' | 'passed'
export type GradingPartKind = 'exam' | 'presentation' | 'paper' | 'project' | 'other'
export type Day = 'mo' | 'di' | 'mi' | 'do' | 'fr' | 'sa' | 'so'
export type Interval = 'weekly' | 'biweekly' | 'monthly'

// An id of null marks an entry that has not been saved yet.
export interface Professor {
  id: number | null
  name: string
  mail: string
  consultationHours: string
}

export interface GradingPart {
  id: number | null
  kind: GradingPartKind
  deadline: boolean
  date: string | null
  startTime: string | null
  endTime: string | null
  room: string
  partlyGrade: number | null
  done: boolean
}

export interface Grade {
  id: number | null
  status: GradeStatus
  finalGrade: number | null
  parts: GradingPart[]
}

export interface Lecture {
  id: number | null
  day: Day
  startTime: string
  endTime: string
  room: string
  interval: Interval
  additionalInformation: string
}

export interface Module {
  id: number
  name: string
  color: string
  status: ModuleStatus
  semesterIds: number[]
  professor: Professor | null
  lectures: Lecture[]
  grades: Grade[]
}

export type ModuleInput = Omit<Module, 'id'>

export interface User {
  id: number
  email: string
  name: string
  displayName: string
  picture: string | null
  studyCourse: StudyCourse | null
  studyCourses: StudyCourse[]
}

export interface Session {
  user: User | null
  googleClientId: string | null
}

export interface Link {
  id: number
  title: string
  url: string
}

export interface Task {
  id: number
  title: string
  subject: string
  dueDate: string | null // YYYY-MM-DD
  important: boolean
  done: boolean
  module: Pick<Module, 'id' | 'name' | 'color'> | null
  detailsId: number // id of the note that holds the details
  hasDetails: boolean
}

export interface NoteFile {
  id: number
  name: string
  size: number
  kind: 'image' | 'pdf' | 'other'
}

export interface NoteSummary {
  id: number
  title: string
  files: NoteFile[]
}

export interface NoteSection {
  id: number
  name: string
  notes: NoteSummary[]
}

export interface Note {
  id: number
  title: string
  content: JSONContent | null
}
