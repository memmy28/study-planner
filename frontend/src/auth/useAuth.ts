import { createContext, useContext } from 'react'
import type { Session } from '../types.ts'

interface Auth extends Session {
  login: (credential: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<Auth | null>(null)

// Use this in any component: const { user, logout } = useAuth()
export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>')
  return auth
}

// For pages behind the login, where there is always a user.
export function useUser() {
  const { user } = useAuth()
  if (!user) throw new Error('useUser must be used behind the login')
  return user
}
