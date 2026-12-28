import { Alert, Box } from '@mui/material'
import { CheckSquareIcon } from '@phosphor-icons/react'
import EmptyState from '../components/EmptyState.tsx'
import PageHeading from '../components/PageHeading.tsx'
import TaskSection from '../components/TaskSection.tsx'
import { useModuleGroups } from '../useModuleGroups.ts'

export default function TodoPage() {
  const { groups, loading, error } = useModuleGroups()

  return (
    <>
      <PageHeading title="ToDo-Liste" />

      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ mt: 3 }}>
        <TaskSection
          moduleGroups={groups}
          loading={loading}
          emptyState={
            <EmptyState icon={CheckSquareIcon}>
              Gerade steht nichts an. Füge oben ein ToDo hinzu.
            </EmptyState>
          }
        />
      </Box>
    </>
  )
}
