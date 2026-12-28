import { createContext, useContext } from 'react'
import type { Session, User } from '../types.ts'

interface Auth extends Session {
  login: (credential: string) => Promise<void>
  logout: () => Promise<void>
  updateUser: (user: User) => void
}

export const AuthContext = createContext<Auth | null>(null)

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>')
  return auth
}

export function useUser() {
  const { user } = useAuth()
  if (!user) throw new Error('useUser must be used behind the login')
  return user
}
