import { useEffect, useState } from 'react'
import { googleLogout } from '@react-oauth/google'
import { Alert, Box, CircularProgress } from '@mui/material'
import * as authApi from '../api/auth.js'
import { AuthContext } from './useAuth.js'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null) // null = still loading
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

  async function login(credential) {
    const { user } = await authApi.loginWithGoogle(credential)
    setSession({ ...session, user })
  }

  async function logout() {
    await authApi.logout()
    googleLogout()
    setSession({ ...session, user: null })
  }

  return (
    <AuthContext value={{ user: session.user, googleClientId: session.googleClientId, login, logout }}>
      {children}
    </AuthContext>
  )
}
