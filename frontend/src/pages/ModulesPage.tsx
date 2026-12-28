import { Typography } from '@mui/material'
import { BooksIcon } from '@phosphor-icons/react'
import EmptyState from '../components/EmptyState.tsx'

export default function ModulesPage() {
  return (
    <>
      <Typography variant="h1">Module</Typography>
      <EmptyState icon={BooksIcon}>Hier findest du bald alle Module deines Studiums.</EmptyState>
    </>
  )
}
