import { useEffect, useState } from 'react'
import { getModules } from '../api/modules.ts'
import { formatSemester } from '../format.ts'
import type { Semester } from '../types.ts'
import DeleteDialog from './DeleteDialog.tsx'

interface SemesterDeleteDialogProps {
  open: boolean
  semester: Semester
  onClose: () => void
  onDelete: () => void
}

export default function SemesterDeleteDialog({
  open,
  semester,
  onClose,
  onDelete,
}: SemesterDeleteDialogProps) {
  const [lostModules, setLostModules] = useState<string[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    getModules()
      .then((modules) =>
        setLostModules(
          modules
            .filter(({ semesterIds }) => semesterIds.length === 1 && semesterIds[0] === semester.id)
            .map(({ name }) => name),
        ),
      )
      .catch((err: Error) => setError(err.message))
  }, [open, semester.id])

  return (
    <DeleteDialog
      open={open}
      name={formatSemester(semester)}
      disabled={lostModules === null}
      onClose={onClose}
      onDelete={onDelete}
    >
      {error || 'Das Semester wird dauerhaft gelöscht. Das kannst du nicht rückgängig machen.'}
      {lostModules && lostModules.length > 0 && (
        <strong> Diese Module werden mitgelöscht: {lostModules.join(', ')}.</strong>
      )}
    </DeleteDialog>
  )
}
