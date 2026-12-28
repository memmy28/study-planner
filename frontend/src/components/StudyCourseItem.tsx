import { useState, type SubmitEvent } from 'react'
import {
  Button,
  Chip,
  IconButton,
  ListItem,
  ListItemText,
  TextField,
  Tooltip,
} from '@mui/material'
import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { activateStudyCourse, deleteStudyCourse, renameStudyCourse } from '../api/studyCourses.ts'
import type { StudyCourse, User } from '../types.ts'
import DeleteDialog from './DeleteDialog.tsx'

interface StudyCourseItemProps {
  course: StudyCourse
  active: boolean
  onSave: (action: () => Promise<User>) => Promise<boolean>
}

export default function StudyCourseItem({ course, active, onSave }: StudyCourseItemProps) {
  const [editedName, setEditedName] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const hasSemesters = course.semesters.length > 0

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    if (editedName === null) return
    const saved = await onSave(() => renameStudyCourse(course.id, editedName))
    if (saved) setEditedName(null)
  }

  if (editedName !== null) {
    return (
      <ListItem component="form" onSubmit={handleSubmit} divider sx={{ gap: 1, py: 1.5 }}>
        <TextField
          label="Name des Studiengangs"
          name="editedName"
          size="small"
          value={editedName}
          onChange={(event) => setEditedName(event.target.value)}
          required
          autoFocus
          sx={{ flex: 1 }}
        />
        <Button type="submit" variant="contained">
          Speichern
        </Button>
        <Button onClick={() => setEditedName(null)}>Abbrechen</Button>
      </ListItem>
    )
  }

  return (
    <ListItem divider sx={{ gap: 1, py: 1.5 }}>
      <ListItemText primary={course.name} sx={{ overflowWrap: 'anywhere' }} />
      {active ? (
        <Chip label="Aktiv" color="primary" size="small" />
      ) : (
        <Button
          size="small"
          aria-label={`Zu ${course.name} wechseln`}
          onClick={() => onSave(() => activateStudyCourse(course.id))}
        >
          Wechseln
        </Button>
      )}
      <IconButton
        aria-label={`${course.name} bearbeiten`}
        onClick={() => setEditedName(course.name)}
      >
        <PencilSimpleIcon size={20} />
      </IconButton>
      <Tooltip title={hasSemesters ? 'Lösche zuerst alle Semester dieses Studiengangs.' : ''}>
        <span>
          <IconButton
            aria-label={`${course.name} löschen`}
            disabled={hasSemesters}
            onClick={() => setConfirming(true)}
          >
            <TrashIcon size={20} />
          </IconButton>
        </span>
      </Tooltip>

      <DeleteDialog
        open={confirming}
        name={course.name}
        onClose={() => setConfirming(false)}
        onDelete={() => onSave(() => deleteStudyCourse(course.id))}
      >
        Der Studiengang und alle seine ToDos werden dauerhaft gelöscht. Das kannst du nicht
        rückgängig machen.
      </DeleteDialog>
    </ListItem>
  )
}
