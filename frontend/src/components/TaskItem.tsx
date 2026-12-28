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
import { CaretDownIcon, NoteIcon, PlusIcon, StarIcon, TrashIcon } from '@phosphor-icons/react'
import { getModuleColors } from '../color.ts'
import { formatDate } from '../format.ts'
import type { Task } from '../types.ts'
import DeleteDialog from './DeleteDialog.tsx'
import TaskTitle from './TaskTitle.tsx'

const NoteEditor = lazy(() => import('./notes/NoteEditor.tsx'))

interface TaskItemProps {
  task: Task
  divider: boolean
  showModule?: boolean
  onToggle: () => void
  onRename: (title: string) => Promise<boolean>
  onDelete: () => void
  onDetailsChange: (hasDetails: boolean) => void
}

export default function TaskItem({
  task,
  divider,
  showModule,
  onToggle,
  onRename,
  onDelete,
  onDetailsChange,
}: TaskItemProps) {
  const [open, setOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const detailsId = `task-details-${task.id}`

  return (
    <Box component="li" sx={divider ? { borderBottom: 1, borderColor: 'divider' } : undefined}>
      <ListItem
        component="div"
        sx={{ pr: 12 }}
        secondaryAction={
          <>
            <IconButton
              aria-label={`Details zu ${task.title}${task.hasDetails ? '' : ' hinzufügen'}`}
              aria-expanded={open}
              aria-controls={open ? detailsId : undefined}
              onClick={() => setOpen(!open)}
            >
              {task.hasDetails || open ? (
                <CaretDownIcon
                  size={20}
                  style={{
                    transform: open ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.2s',
                  }}
                />
              ) : (
                <PlusIcon size={20} />
              )}
            </IconButton>
            <IconButton
              edge="end"
              aria-label={`${task.title} löschen`}
              onClick={() => setConfirming(true)}
            >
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
          <TaskTitle task={task} onRename={onRename} />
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
          {task.hasDetails && (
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
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            borderTop: 1,
            borderColor: 'divider',
          }}
        >
          <Suspense>
            <NoteEditor
              noteId={task.detailsId}
              onEmptyChange={(empty) => onDetailsChange(!empty)}
            />
          </Suspense>
        </Box>
      </Collapse>
      <DeleteDialog
        open={confirming}
        name={task.title}
        onClose={() => setConfirming(false)}
        onDelete={onDelete}
      >
        Das ToDo wird {task.hasDetails && 'mit allen Details und Dateien '}dauerhaft gelöscht. Das
        kannst du nicht rückgängig machen.
      </DeleteDialog>
    </Box>
  )
}
