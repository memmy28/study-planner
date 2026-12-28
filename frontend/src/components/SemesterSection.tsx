import { useState } from 'react'
import { Link } from 'react-router'
import { Box, Button, Stack, Typography } from '@mui/material'
import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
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
    <Box sx={{ mt: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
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

      <Stack spacing={2} sx={{ mb: 3 }}>
        {modules.length === 0 && (
          <Typography sx={{ color: 'text.secondary' }}>
            Noch keine Module für das {formatSemester(semester)} vorhanden.
          </Typography>
        )}
        {modules.map((module) => (
          <ModuleCard key={module.id} module={module} onDelete={() => onDeleteModule(module.id)} />
        ))}
      </Stack>

      <Button
        component={Link}
        to={`/semester/${semester.id}/modul/neu`}
        variant="contained"
        startIcon={<PlusIcon />}
        sx={{ mt: 'auto', alignSelf: 'flex-end' }}
      >
        Neues Modul hinzufügen
      </Button>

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
