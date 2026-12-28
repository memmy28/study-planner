import { Link } from 'react-router'
import { Box, Button, Divider, Typography } from '@mui/material'
import { CalendarPlusIcon, PlusIcon } from '@phosphor-icons/react'
import { useUser } from '../auth/useAuth.ts'
import EmptyState from '../components/EmptyState.tsx'
import HeadingRow from '../components/HeadingRow.tsx'
import { formatSemester } from '../format.ts'

export default function ModulesPage() {
  const { studyCourse } = useUser()
  if (!studyCourse) return null

  return (
    <>
      <HeadingRow variant="h1" title="Module">
        <Button
          component={Link}
          to={`/studium/${studyCourse.id}/semester/neu`}
          variant="contained"
          startIcon={<PlusIcon />}
        >
          Neues Semester hinzufügen
        </Button>
      </HeadingRow>

      {studyCourse.semesters.length === 0 && (
        <EmptyState icon={CalendarPlusIcon}>
          Füge dein erstes Semester hinzu, um deine Module zu planen.
        </EmptyState>
      )}

      {studyCourse.semesters.map((semester) => (
        <Box component="section" key={semester.id} sx={{ mt: 4 }}>
          <HeadingRow variant="h2" title={formatSemester(semester)}>
            <Button disabled startIcon={<PlusIcon />}>
              Neues Modul hinzufügen
            </Button>
          </HeadingRow>
          <Divider sx={{ mt: 1, mb: 2 }} />
          <Typography sx={{ color: 'text.secondary' }}>
            Dieses Semester hat noch keine Module. Füge dein erstes hinzu.
          </Typography>
        </Box>
      ))}
    </>
  )
}
