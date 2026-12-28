import { List } from '@mui/material'
import type { Task } from '../types.ts'
import TaskItem from './TaskItem.tsx'

interface TaskListProps {
  tasks: Task[]
  showModule?: boolean
  onToggle: (task: Task) => void
  onRename: (task: Task, title: string) => Promise<boolean>
  onDelete: (task: Task) => void
  onDetailsChange: (task: Task, hasDetails: boolean) => void
}

export default function TaskList({
  tasks,
  showModule,
  onToggle,
  onRename,
  onDelete,
  onDetailsChange,
}: TaskListProps) {
  return (
    <List disablePadding>
      {tasks.map((task, index) => (
        <TaskItem
          key={task.id}
          task={task}
          divider={index < tasks.length - 1}
          showModule={showModule}
          onToggle={() => onToggle(task)}
          onRename={(title) => onRename(task, title)}
          onDelete={() => onDelete(task)}
          onDetailsChange={(hasDetails) => onDetailsChange(task, hasDetails)}
        />
      ))}
    </List>
  )
}
