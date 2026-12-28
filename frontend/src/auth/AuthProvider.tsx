import { useEffect, useState, type ReactNode } from 'react'
import { googleLogout } from '@react-oauth/google'
import { Alert, Box, CircularProgress } from '@mui/material'
import * as authApi from '../api/auth.ts'
import type { Session, User } from '../types.ts'
import { AuthContext } from './useAuth.ts'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    authApi
      .getSession()
      .then(setSession)
      .catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    const clearUser = () => setSession((current) => current && { ...current, user: null })
    window.addEventListener('logged-out', clearUser)
    return () => window.removeEventListener('logged-out', clearUser)
  }, [])

  if (!session) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 3 }}>
        {error ? <Alert severity="error">{error}</Alert> : <CircularProgress />}
      </Box>
    )
  }

  const login = async (credential: string) => {
    const { user } = await authApi.loginWithGoogle(credential)
    setSession({ ...session, user })
  }

  const logout = async () => {
    await authApi.logout()
    googleLogout()
    setSession({ ...session, user: null })
  }

  const updateUser = (user: User) => setSession((current) => current && { ...current, user })

  return (
    <AuthContext value={{ ...session, login, logout, updateUser }}>
      {children}
    </AuthContext>
  )
}
