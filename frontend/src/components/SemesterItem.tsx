import { useState } from 'react'
import { Link } from 'react-router'
import { IconButton, ListItem, ListItemText } from '@mui/material'
import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { deleteSemester } from '../api/semesters.ts'
import { formatDate, formatSemester } from '../format.ts'
import type { Semester, User } from '../types.ts'
import DeleteDialog from './DeleteDialog.tsx'

interface SemesterItemProps {
  semester: Semester
  courseName: string
  onSave: (action: () => Promise<User>) => Promise<boolean>
}

export default function SemesterItem({ semester, courseName, onSave }: SemesterItemProps) {
  const [confirming, setConfirming] = useState(false)
  const name = formatSemester(semester)

  return (
    <ListItem divider sx={{ gap: 1, pl: 4 }}>
      <ListItemText
        primary={name}
        secondary={`${formatDate(semester.startDate)} – ${formatDate(semester.endDate)}`}
      />
      <IconButton component={Link} to={`/semester/${semester.id}`} aria-label={`${name} bearbeiten`}>
        <PencilSimpleIcon size={20} />
      </IconButton>
      <IconButton aria-label={`${name} löschen`} onClick={() => setConfirming(true)}>
        <TrashIcon size={20} />
      </IconButton>

      <DeleteDialog
        open={confirming}
        name={name}
        onClose={() => setConfirming(false)}
        onDelete={() => onSave(() => deleteSemester(semester.id))}
      >
        Das Semester wird dauerhaft aus „{courseName}“ gelöscht. Das kannst du nicht rückgängig
        machen.
      </DeleteDialog>
    </ListItem>
  )
}
