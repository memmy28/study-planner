export interface StudyCourse {
  id: number
  name: string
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

export interface Session {
  user: User | null
  googleClientId: string | null
}

export interface Task {
  id: number
  title: string
  subject: string
  dueDate: string | null // YYYY-MM-DD
  done: boolean
}
