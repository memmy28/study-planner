import { Typography } from '@mui/material'
import { HouseIcon } from '@phosphor-icons/react'
import { useAuth } from '../auth/useAuth.js'
import EmptyState from '../components/EmptyState.jsx'

export default function OverviewPage() {
  const { user } = useAuth()

  return (
    <>
      <Typography variant="h1">Übersicht</Typography>
      <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>Hallo, {user.firstName}!</Typography>
      <EmptyState icon={HouseIcon}>Hier entsteht deine Übersicht.</EmptyState>
    </>
  )
}
