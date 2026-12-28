import { useState } from 'react'
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'
import { Alert, Box, Paper, Typography } from '@mui/material'
import { useAuth } from '../auth/useAuth.ts'
import StarIcon from '../components/StarIcon.tsx'

const backgroundStars = [
  {
    size: '110vmin',
    rotate: -14,
    position: { top: '-44vmin', left: '-36vmin' },
    portraitDisplay: 'flex',
  },
  {
    size: '66vmin',
    rotate: 24,
    position: { top: '-30vmin', right: '4vmin' },
    portraitDisplay: 'none',
  },
  {
    size: '72vmin',
    rotate: 12,
    position: { bottom: '-38vmin', left: 0 },
    portraitDisplay: 'none',
  },
  {
    size: '124vmin',
    rotate: -8,
    position: { bottom: '-58vmin', right: '-42vmin' },
    portraitDisplay: 'flex',
  },
]

export default function LoginPage() {
  const { googleClientId, login } = useAuth()
  const [error, setError] = useState('')

  const showGoogleError = () => setError('Die Anmeldung mit Google hat nicht geklappt.')

  return (
    <Box
      component="main"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
      }}
    >
      {backgroundStars.map(({ size, rotate, position, portraitDisplay }) => (
        <Box
          key={size}
          aria-hidden
          sx={{
            position: 'absolute',
            ...position,
            display: 'flex',
            '@media (orientation: portrait)': { display: portraitDisplay },
            rotate: `${rotate}deg`,
            color: 'background.paper',
          }}
        >
          <StarIcon size={size} />
        </Box>
      ))}
      <Paper
        sx={{
          position: 'relative',
          p: 5,
          width: '100%',
          maxWidth: 400,
          textAlign: 'center',
          borderRadius: 2,
          // Keeps the card visible where a star of the same color is behind it.
          boxShadow: (theme) => `0 0 0 10px ${theme.vars.palette.background.default}`,
        }}
      >
        <Box
          aria-hidden
          sx={{ display: 'inline-flex', rotate: '-12deg', color: 'primary.main' }}
        >
          <StarIcon size={96} />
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
