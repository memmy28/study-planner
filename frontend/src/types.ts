// The shapes the backend sends (see backend/src/types.ts).
export interface User {
  id: number
  email: string
  name: string
  firstName: string
  picture: string | null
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
