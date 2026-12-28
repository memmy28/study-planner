import { List, Paper } from '@mui/material'
import type { Task } from '../types.ts'
import TaskItem from './TaskItem.tsx'

interface TaskListProps {
  tasks: Task[]
  showModule?: boolean
  onToggle: (task: Task) => void
  onDelete: (task: Task) => void
}

export default function TaskList({ tasks, showModule, onToggle, onDelete }: TaskListProps) {
  return (
    <Paper>
      <List disablePadding>
        {tasks.map((task, index) => (
          <TaskItem
            key={task.id}
            task={task}
            divider={index < tasks.length - 1}
            showModule={showModule}
            onToggle={() => onToggle(task)}
            onDelete={() => onDelete(task)}
          />
        ))}
      </List>
    </Paper>
  )
}
