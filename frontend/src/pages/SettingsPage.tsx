import { Avatar, Box, Paper, Typography } from '@mui/material'
import { useUser } from '../auth/useAuth.ts'
import DisplayNameForm from '../components/DisplayNameForm.tsx'
import HeadingRow from '../components/HeadingRow.tsx'
import StopAppButton from '../components/StopAppButton.tsx'

export default function SettingsPage() {
  const user = useUser()

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <HeadingRow title="Einstellungen">
          <StopAppButton />
        </HeadingRow>
      </Box>
      <Paper sx={{ p: 2, mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar src={user.picture ?? undefined} alt="" slotProps={{ img: { referrerPolicy: 'no-referrer' } }}>
          {user.displayName[0]}
        </Avatar>
        <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <Typography sx={{ fontWeight: 600 }}>{user.name}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {user.email}
          </Typography>
        </Box>
      </Paper>

      <DisplayNameForm />
    </>
  )
}
