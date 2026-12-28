import type { ReactNode } from 'react'
import { Box, Paper } from '@mui/material'
import TaskForm, { type TaskFormProps } from './TaskForm.tsx'

export default function TaskPanel({ children, ...formProps }: TaskFormProps & { children: ReactNode }) {
  return (
    <Paper>
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <TaskForm {...formProps} />
      </Box>
      {children}
    </Paper>
  )
}
