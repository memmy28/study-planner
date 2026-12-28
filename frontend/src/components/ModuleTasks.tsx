import { Alert, Box, Typography } from '@mui/material'
import { useTasks } from '../useTasks.ts'
import TaskForm from './TaskForm.tsx'
import TaskList from './TaskList.tsx'

export default function ModuleTasks({ moduleId }: { moduleId: number }) {
  const { tasks, error, addTask, toggleTask, removeTask } = useTasks(moduleId)

  return (
    <>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Box sx={{ mb: 3 }}>
        <TaskForm moduleId={moduleId} onSubmit={addTask} />
      </Box>
      {tasks?.length === 0 && (
        <Typography sx={{ color: 'text.secondary' }}>
          Für dieses Modul steht gerade nichts an.
        </Typography>
      )}
      {tasks && tasks.length > 0 && (
        <TaskList tasks={tasks} onToggle={toggleTask} onDelete={removeTask} />
      )}
    </>
  )
}
