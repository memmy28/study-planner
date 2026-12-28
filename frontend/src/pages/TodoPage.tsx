import { Alert, Box, Typography } from '@mui/material'
import { CheckSquareIcon } from '@phosphor-icons/react'
import EmptyState from '../components/EmptyState.tsx'
import TaskForm from '../components/TaskForm.tsx'
import TaskList from '../components/TaskList.tsx'
import { useTasks } from '../useTasks.ts'

export default function TodoPage() {
  const { tasks, error, addTask, toggleTask, removeTask } = useTasks(null)

  return (
    <>
      <Typography variant="h1">ToDo-Liste</Typography>

      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ my: 3 }}>
        <TaskForm moduleId={null} onSubmit={addTask} />
      </Box>

      {tasks?.length === 0 && (
        <EmptyState icon={CheckSquareIcon}>
          Gerade steht nichts an. Füge oben eine Aufgabe hinzu.
        </EmptyState>
      )}
      {tasks && tasks.length > 0 && (
        <TaskList tasks={tasks} showModule onToggle={toggleTask} onDelete={removeTask} />
      )}
    </>
  )
}
