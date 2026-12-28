import { Link as RouterLink } from 'react-router'
import {
  Box,
  Checkbox,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
} from '@mui/material'
import { TrashIcon } from '@phosphor-icons/react'
import { getModuleColors } from '../color.ts'
import { formatDate } from '../format.ts'
import type { Task } from '../types.ts'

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
          <ListItem
            key={task.id}
            divider={index < tasks.length - 1}
            secondaryAction={
              <IconButton
                edge="end"
                aria-label={`${task.title} löschen`}
                onClick={() => onDelete(task)}
              >
                <TrashIcon size={20} />
              </IconButton>
            }
          >
            <ListItemIcon sx={{ minWidth: 44 }}>
              <Checkbox
                edge="start"
                checked={task.done}
                onChange={() => onToggle(task)}
                slotProps={{ input: { 'aria-label': `${task.title} erledigt` } }}
              />
            </ListItemIcon>
            <ListItemText
              disableTypography
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                columnGap: 1,
                rowGap: 0.5,
                overflowWrap: 'anywhere',
                opacity: task.done ? 0.6 : 1,
              }}
            >
              <Box
                component="span"
                sx={{ minWidth: 0, textDecoration: task.done ? 'line-through' : 'none' }}
              >
                {task.title}
              </Box>
              {task.dueDate && (
                <Box component="span" sx={{ color: 'text.secondary' }}>
                  @{formatDate(task.dueDate)}
                </Box>
              )}
              {task.important && (
                <Box component="span" sx={{ color: 'primary.main', fontWeight: 700 }}>
                  !Wichtig
                </Box>
              )}
              {task.subject && <Chip size="small" label={task.subject} />}
              {showModule && task.module && (
                <Chip
                  size="small"
                  clickable
                  component={RouterLink}
                  to={`/modul/${task.module.id}`}
                  label={task.module.name}
                  sx={{
                    ...getModuleColors(task.module.color),
                    '&:hover, &.Mui-focusVisible': {
                      ...getModuleColors(task.module.color),
                      filter: 'brightness(1.1)',
                    },
                  }}
                />
              )}
            </ListItemText>
          </ListItem>
        ))}
      </List>
    </Paper>
  )
}
