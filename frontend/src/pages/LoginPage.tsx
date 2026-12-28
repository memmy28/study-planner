import { useState } from 'react'
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'
import { Alert, Box, Paper, Typography } from '@mui/material'
import { NotebookIcon } from '@phosphor-icons/react'
import { useAuth } from '../auth/useAuth.ts'

export default function LoginPage() {
  const { googleClientId, login } = useAuth()
  const [error, setError] = useState('')

  const showGoogleError = () => setError('Die Anmeldung mit Google hat nicht geklappt.')

  return (
    <Box component="main" sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Paper sx={{ p: 5, width: '100%', maxWidth: 400, textAlign: 'center', borderRadius: 2 }}>
        <Box sx={{ color: 'primary.main' }}>
          <NotebookIcon size={52} weight="fill" />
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
