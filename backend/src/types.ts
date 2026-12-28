export interface UserRow {
  id: number
  google_id: string
  email: string
  name: string
  first_name: string
  display_name: string | null
  picture: string | null
  study_course_id: number | null
  created_at: string
}

export interface StudyCourseRow {
  id: number
  name: string
}

export interface SemesterRow {
  id: number
  study_course_id: number
  kind: SemesterKind
  year: number
  start_date: string
  end_date: string
}

export type SemesterKind = 'winter' | 'summer'

export interface Semester {
  id: number
  kind: SemesterKind
  year: number
  startDate: string
  endDate: string
}

export interface StudyCourse {
  id: number
  name: string
  semesters: Semester[]
}

export interface TaskRow {
  id: number
  user_id: number
  study_course_id: number | null
  title: string
  subject: string
  due_date: string | null
  important: number
  done: number
  created_at: string
  module_id: number | null
  module_name: string | null
  module_color: string | null
  details_id: number
  has_details: number
}

export interface NoteSectionRow {
  id: number
  module_id: number
  name: string
  position: number
}

export interface NoteRow {
  id: number
  section_id: number | null
  task_id: number | null
  title: string
  content: string | null
}

export interface NoteFileRow {
  id: number
  note_id: number
  name: string
  size: number
  data: Buffer
}

export interface ProfessorRow {
  id: number
  user_id: number
  name: string
  mail: string
  consultation_hours: string
}

export interface ModuleRow {
  id: number
  user_id: number
  name: string
  color: string
  status: 'upcoming' | 'ongoing' | 'passed' | 'aborted'
  professor_id: number | null
}

export interface LectureRow {
  id: number
  module_id: number
  day: 'mo' | 'di' | 'mi' | 'do' | 'fr' | 'sa' | 'so'
  start_time: string
  end_time: string
  room: string
  interval: 'weekly' | 'biweekly' | 'monthly'
  additional_information: string
}

export interface GradeRow {
  id: number
  module_id: number
  status: 'not_finished' | 'finished_but_not_graded' | 'failed' | 'passed'
  final_grade: number | null
}

export interface GradingPartRow {
  id: number
  grade_id: number
  kind: 'exam' | 'presentation' | 'paper' | 'project' | 'other'
  deadline: number
  date: string | null
  start_time: string | null
  end_time: string | null
  room: string
  partly_grade: number | null
  done: number
}

export interface User {
  id: number
  email: string
  name: string
  displayName: string
  picture: string | null
  studyCourse: StudyCourse | null
  studyCourses: StudyCourse[]
}

export interface Task {
  id: number
  title: string
  subject: string
  dueDate: string | null
  important: boolean
  done: boolean
  module: { id: number; name: string; color: string } | null
  detailsId: number
  hasDetails: boolean
}

declare global {
  namespace Express {
    interface Request {
      user: UserRow // set by requireUser, so only use it on routes behind that
    }
  }
}
