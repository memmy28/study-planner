import { lazy, Suspense, useState } from 'react'
import { Link as RouterLink } from 'react-router'
import {
  Box,
  Checkbox,
  Chip,
  Collapse,
  IconButton,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import { CaretDownIcon, NoteIcon, StarIcon, TrashIcon } from '@phosphor-icons/react'
import { getModuleColors } from '../color.ts'
import { formatDate } from '../format.ts'
import type { Task } from '../types.ts'

const NoteEditor = lazy(() => import('./notes/NoteEditor.tsx'))

interface TaskItemProps {
  task: Task
  divider: boolean
  showModule?: boolean
  onToggle: () => void
  onDelete: () => void
}

export default function TaskItem({ task, divider, showModule, onToggle, onDelete }: TaskItemProps) {
  const [open, setOpen] = useState(false)
  const [hasDetails, setHasDetails] = useState(task.hasDetails)
  const detailsId = `task-details-${task.id}`

  return (
    <Box component="li" sx={divider ? { borderBottom: 1, borderColor: 'divider' } : undefined}>
      <ListItem
        component="div"
        sx={{ pr: 12 }}
        secondaryAction={
          <>
            <IconButton
              aria-label={`Details zu ${task.title}`}
              aria-expanded={open}
              aria-controls={open ? detailsId : undefined}
              onClick={() => setOpen(!open)}
            >
              <CaretDownIcon
                size={20}
                style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
              />
            </IconButton>
            <IconButton edge="end" aria-label={`${task.title} löschen`} onClick={onDelete}>
              <TrashIcon size={20} />
            </IconButton>
          </>
        }
      >
        <ListItemIcon sx={{ minWidth: 44 }}>
          <Checkbox
            edge="start"
            checked={task.done}
            onChange={onToggle}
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
              {formatDate(task.dueDate)}
            </Box>
          )}
          {task.important && (
            <Box component="span" sx={{ display: 'flex', color: 'primary.main' }}>
              <StarIcon size={18} weight="fill" role="img" aria-label="Wichtig" />
            </Box>
          )}
          {hasDetails && (
            <Box component="span" sx={{ display: 'flex', color: 'text.secondary' }}>
              <NoteIcon size={18} role="img" aria-label="Hat Details" />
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
      <Collapse id={detailsId} in={open} unmountOnExit>
        <Box sx={{ minHeight: 200, borderTop: 1, borderColor: 'divider' }}>
          <Suspense>
            <NoteEditor
              noteId={task.detailsId}
              onEmptyChange={(empty) => setHasDetails(!empty)}
            />
          </Suspense>
        </Box>
      </Collapse>
    </Box>
  )
}
