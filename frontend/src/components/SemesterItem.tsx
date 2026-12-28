import { useState } from 'react'
import { Link } from 'react-router'
import { IconButton, ListItem, ListItemText } from '@mui/material'
import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { deleteSemester } from '../api/semesters.ts'
import { formatDate, formatSemester } from '../format.ts'
import type { Semester, User } from '../types.ts'
import SemesterDeleteDialog from './SemesterDeleteDialog.tsx'

interface SemesterItemProps {
  semester: Semester
  onSave: (action: () => Promise<User>) => Promise<boolean>
}

export default function SemesterItem({ semester, onSave }: SemesterItemProps) {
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

      <SemesterDeleteDialog
        open={confirming}
        semester={semester}
        onClose={() => setConfirming(false)}
        onDelete={() => onSave(() => deleteSemester(semester.id))}
      />
    </ListItem>
  )
}
