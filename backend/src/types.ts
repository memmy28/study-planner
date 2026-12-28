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

export interface StudyCourse {
  id: number
  name: string
}

export interface TaskRow {
  id: number
  user_id: number
  study_course_id: number | null
  title: string
  subject: string
  due_date: string | null
  done: number
  created_at: string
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
  done: boolean
}

declare global {
  namespace Express {
    interface Request {
      user: UserRow // set by requireUser, so only use it on routes behind that
    }
  }
}
