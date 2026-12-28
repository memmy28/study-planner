import {
  Avatar,
  Box,
  FormControlLabel,
  Paper,
  Switch,
  Typography,
  useColorScheme,
} from '@mui/material'
import { useUser } from '../auth/useAuth.ts'

export default function SettingsPage() {
  const user = useUser()
  const { mode, setMode } = useColorScheme() // the choice is remembered in this browser

  return (
    <>
      <Typography variant="h1" sx={{ mb: 3 }}>
        Einstellungen
      </Typography>

      <Paper sx={{ p: 2, mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar src={user.picture ?? undefined} alt="" slotProps={{ img: { referrerPolicy: 'no-referrer' } }}>
          {user.firstName[0]}
        </Avatar>
        <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <Typography sx={{ fontWeight: 600 }}>{user.name}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {user.email}
          </Typography>
        </Box>
      </Paper>

      <Paper sx={{ px: 2, py: 1 }}>
        <FormControlLabel
          control={
            <Switch
              checked={mode === 'dark'}
              onChange={(event) => setMode(event.target.checked ? 'dark' : 'light')}
            />
          }
          label="Dunkles Design"
        />
      </Paper>
    </>
  )
}
