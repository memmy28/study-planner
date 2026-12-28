import { useState } from 'react'
import { IconButton, ListItem, ListItemText } from '@mui/material'
import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { deleteSemester, updateSemester } from '../api/semesters.ts'
import { formatDate, formatSemester } from '../format.ts'
import type { Semester, User } from '../types.ts'
import SemesterDeleteDialog from './SemesterDeleteDialog.tsx'
import SemesterDialog from './SemesterDialog.tsx'

interface SemesterItemProps {
  semester: Semester
  onSave: (action: () => Promise<User>) => Promise<boolean>
}

export default function SemesterItem({ semester, onSave }: SemesterItemProps) {
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const name = formatSemester(semester)

  return (
    <ListItem divider sx={{ gap: 1, pl: 4 }}>
      <ListItemText
        primary={name}
        secondary={`${formatDate(semester.startDate)} – ${formatDate(semester.endDate)}`}
      />
      <IconButton aria-label={`${name} bearbeiten`} onClick={() => setEditing(true)}>
        <PencilSimpleIcon size={20} />
      </IconButton>
      <IconButton aria-label={`${name} löschen`} onClick={() => setConfirming(true)}>
        <TrashIcon size={20} />
      </IconButton>

      {editing && (
        <SemesterDialog
          semester={semester}
          onSave={(input) => updateSemester(semester.id, input)}
          onClose={() => setEditing(false)}
        />
      )}
      <SemesterDeleteDialog
        open={confirming}
        semester={semester}
        onClose={() => setConfirming(false)}
        onDelete={() => onSave(() => deleteSemester(semester.id))}
      />
    </ListItem>
  )
}
