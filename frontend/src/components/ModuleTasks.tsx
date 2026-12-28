import { useState } from 'react'
import { Alert, Box, Button, Typography } from '@mui/material'
import { PlusIcon } from '@phosphor-icons/react'
import { useTasks } from '../useTasks.ts'
import TaskForm from './TaskForm.tsx'
import TaskList from './TaskList.tsx'

export default function ModuleTasks({ moduleId }: { moduleId: number }) {
  const { tasks, error, addTask, toggleTask, removeTask } = useTasks(moduleId)
  const [adding, setAdding] = useState(false)

  return (
    <Box component="section" aria-label="ToDo-Liste">
      <Typography variant="h2" sx={{ mb: 2 }}>
        ToDo-Liste
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {tasks?.length === 0 && (
        <Typography sx={{ color: 'text.secondary' }}>
          Für dieses Modul steht gerade nichts an.
        </Typography>
      )}
      {tasks && tasks.length > 0 && (
        <TaskList tasks={tasks} onToggle={toggleTask} onDelete={removeTask} />
      )}
      <Box sx={{ mt: 2 }}>
        {adding ? (
          <TaskForm
            moduleId={moduleId}
            autoFocus
            onSubmit={addTask}
            onCancel={() => setAdding(false)}
          />
        ) : (
          <Button variant="outlined" startIcon={<PlusIcon />} onClick={() => setAdding(true)}>
            Neues ToDo hinzufügen
          </Button>
        )}
      </Box>
    </Box>
  )
}
