import type { ReactNode } from 'react'
import { Alert, Box, Button, Stack } from '@mui/material'
import { FunnelIcon } from '@phosphor-icons/react'
import type { ModuleGroup } from '../useModuleGroups.ts'
import { applyTaskFilters, useTaskFilters } from '../useTaskFilters.ts'
import { useTasks } from '../useTasks.ts'
import DeleteDoneTasks from './DeleteDoneTasks.tsx'
import EmptyState from './EmptyState.tsx'
import TaskFilterBar from './TaskFilterBar.tsx'
import TaskList from './TaskList.tsx'
import TaskPanel from './TaskPanel.tsx'

interface TaskSectionProps {
  moduleId?: number
  moduleGroups?: ModuleGroup[]
  loading?: boolean
  emptyState: ReactNode
}

export default function TaskSection({
  moduleId,
  moduleGroups,
  loading,
  emptyState,
}: TaskSectionProps) {
  const { tasks, error, addTask, toggleTask, renameTask, removeTasks, setHasDetails } = useTasks(
    moduleId ?? null,
  )
  const { filters, updateFilters } = useTaskFilters()

  // The URL can still name modules that were deleted or belong to another study course.
  const knownIds = (moduleGroups ?? []).flatMap(({ modules }) => modules.map(({ id }) => id))
  const activeFilters = {
    ...filters,
    moduleIds: filters.moduleIds.filter((id) => knownIds.includes(id)),
  }
  const hasTasks = tasks !== null && tasks.length > 0 && !loading
  const visibleTasks = hasTasks ? applyTaskFilters(tasks, activeFilters) : []

  return (
    <>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {hasTasks && (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          useFlexGap
          spacing={1.5}
          sx={{ mb: 2, justifyContent: 'space-between' }}
        >
          <TaskFilterBar
            filters={activeFilters}
            moduleGroups={moduleGroups}
            onChange={updateFilters}
          />
          <DeleteDoneTasks tasks={visibleTasks} onDelete={removeTasks} />
        </Stack>
      )}
      <TaskPanel moduleId={moduleId} moduleGroups={moduleGroups} onSubmit={addTask}>
        {tasks?.length === 0 && emptyState}
        {visibleTasks.length > 0 && (
          <TaskList
            tasks={visibleTasks}
            showModule={moduleId === undefined}
            onToggle={toggleTask}
            onRename={renameTask}
            onDelete={(task) => removeTasks([task])}
            onDetailsChange={setHasDetails}
          />
        )}
        {hasTasks && visibleTasks.length === 0 && (
          <Box sx={{ pb: 3, textAlign: 'center' }}>
            <EmptyState icon={FunnelIcon}>Keine ToDos passen zu deinen Filtern.</EmptyState>
            <Button onClick={() => updateFilters({ important: false, moduleIds: [] })}>
              Filter zurücksetzen
            </Button>
          </Box>
        )}
      </TaskPanel>
    </>
  )
}
