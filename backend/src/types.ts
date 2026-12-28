// Rows as they are stored in the database (see db.ts).
export interface UserRow {
  id: number
  google_id: string
  email: string
  name: string
  first_name: string
  picture: string | null
  created_at: string
}

export interface TaskRow {
  id: number
  user_id: number
  title: string
  subject: string
  due_date: string | null
  done: number
  created_at: string
}

// The shapes that are sent to the frontend.
export interface User {
  id: number
  email: string
  name: string
  firstName: string
  picture: string | null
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
