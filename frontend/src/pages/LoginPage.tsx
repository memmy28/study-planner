import { useState } from 'react'
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'
import { Alert, Box, Paper, Typography } from '@mui/material'
import { StarIcon } from '@phosphor-icons/react'
import { useAuth } from '../auth/useAuth.ts'

const stars = [
  { size: 54, top: 0, left: 0, rotate: -14 },
  { size: 32, top: 44, left: 50, rotate: 20 },
  { size: 42, top: 6, left: 82, rotate: 8 },
]

export default function LoginPage() {
  const { googleClientId, login } = useAuth()
  const [error, setError] = useState('')

  const showGoogleError = () => setError('Die Anmeldung mit Google hat nicht geklappt.')

  return (
    <Box component="main" sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Paper sx={{ p: 5, width: '100%', maxWidth: 400, textAlign: 'center', borderRadius: 2 }}>
        <Box
          aria-hidden
          sx={{ position: 'relative', width: 124, height: 76, mx: 'auto', color: 'primary.main' }}
        >
          {stars.map(({ size, top, left, rotate }) => (
            <Box
              key={left}
              sx={{ position: 'absolute', top, left, display: 'flex', rotate: `${rotate}deg` }}
            >
              <StarIcon size={size} weight="fill" />
            </Box>
          ))}
        </Box>
        <Typography variant="h1" sx={{ mt: 1 }}>
          Study Planner
        </Typography>
        <Typography sx={{ color: 'text.secondary', mt: 1, mb: 4 }}>
          Melde dich an, um deinen Workspace zu öffnen.
        </Typography>

        {googleClientId ? (
          // colorScheme: 'light' stops the browser drawing a white box behind Google's button
          <Box sx={{ display: 'flex', justifyContent: 'center', colorScheme: 'light' }}>
            <GoogleOAuthProvider clientId={googleClientId} locale="de" onScriptLoadError={showGoogleError}>
              <GoogleLogin
                onSuccess={({ credential }) => login(credential ?? '').catch((err: Error) => setError(err.message))}
                onError={showGoogleError}
              />
            </GoogleOAuthProvider>
          </Box>
        ) : (
          <Alert severity="info" sx={{ textAlign: 'left' }}>
            Die Google-Anmeldung ist noch nicht eingerichtet. Trage deine GOOGLE_CLIENT_ID in
            backend/.env ein und starte das Backend neu. Die Anleitung steht in der README.
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mt: 3, textAlign: 'left' }}>
            {error}
          </Alert>
        )}
      </Paper>
    </Box>
  )
}
