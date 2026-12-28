import { Typography } from '@mui/material'
import { HouseIcon } from '@phosphor-icons/react'
import { useUser } from '../auth/useAuth.ts'
import EmptyState from '../components/EmptyState.tsx'

export default function OverviewPage() {
  const user = useUser()

  return (
    <>
      <Typography variant="h1">Übersicht</Typography>
      <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>Hallo, {user.displayName}!</Typography>
      <EmptyState icon={HouseIcon}>Hier siehst du bald alles Wichtige zu deinem Studium.</EmptyState>
    </>
  )
}
