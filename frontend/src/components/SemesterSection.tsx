import { useState } from 'react'
import { Box, Button, Stack, Typography } from '@mui/material'
import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { updateSemester } from '../api/semesters.ts'
import { formatSemester, getSemesterPhase } from '../format.ts'
import type { Module, Semester } from '../types.ts'
import ModuleCard from './ModuleCard.tsx'
import SemesterDeleteDialog from './SemesterDeleteDialog.tsx'
import SemesterDialog from './SemesterDialog.tsx'

interface SemesterSectionProps {
  semester: Semester
  modules: Module[]
  onDeleteSemester: () => void
  onDeleteModule: (id: number) => void
}

export default function SemesterSection({
  semester,
  modules,
  onDeleteSemester,
  onDeleteModule,
}: SemesterSectionProps) {
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  return (
    <Box sx={{ mt: 3 }}>
      {getSemesterPhase(semester) === 'current' && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          <Button
            variant="outlined"
            startIcon={<PencilSimpleIcon />}
            onClick={() => setEditing(true)}
          >
            Semester bearbeiten
          </Button>
          <Button variant="outlined" startIcon={<TrashIcon />} onClick={() => setConfirming(true)}>
            Semester löschen
          </Button>
        </Box>
      )}

      <Stack spacing={2}>
        {modules.length === 0 && (
          <Typography sx={{ color: 'text.secondary' }}>
            Noch keine Module für das {formatSemester(semester)} vorhanden.
          </Typography>
        )}
        {modules.map((module) => (
          <ModuleCard key={module.id} module={module} onDelete={() => onDeleteModule(module.id)} />
        ))}
      </Stack>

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
        onDelete={onDeleteSemester}
      />
    </Box>
  )
}
