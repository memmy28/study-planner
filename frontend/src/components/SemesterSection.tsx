import { useState } from 'react'
import { Link } from 'react-router'
import { Box, Button, Stack, Typography } from '@mui/material'
import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { formatSemester, getSemesterPhase } from '../format.ts'
import type { Module, Semester } from '../types.ts'
import ModuleCard from './ModuleCard.tsx'
import SemesterDeleteDialog from './SemesterDeleteDialog.tsx'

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
  const [confirming, setConfirming] = useState(false)
  return (
    <Box sx={{ mt: 3 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Button
          component={Link}
          to={`/semester/${semester.id}/modul/neu`}
          variant="outlined"
          startIcon={<PlusIcon />}
        >
          Neues Modul hinzufügen
        </Button>
        {getSemesterPhase(semester) === 'current' && (
          <>
            <Button
              component={Link}
              to={`/semester/${semester.id}`}
              variant="outlined"
              startIcon={<PencilSimpleIcon />}
            >
              Semester bearbeiten
            </Button>
            <Button
              variant="outlined"
              startIcon={<TrashIcon />}
              onClick={() => setConfirming(true)}
            >
              Semester löschen
            </Button>
          </>
        )}
      </Box>

      <Stack spacing={2} sx={{ mt: 2 }}>
        {modules.length === 0 && (
          <Typography sx={{ color: 'text.secondary' }}>
            Noch keine Module für das {formatSemester(semester)} vorhanden.
          </Typography>
        )}
        {modules.map((module) => (
          <ModuleCard key={module.id} module={module} onDelete={() => onDeleteModule(module.id)} />
        ))}
      </Stack>

      <SemesterDeleteDialog
        open={confirming}
        semester={semester}
        onClose={() => setConfirming(false)}
        onDelete={onDeleteSemester}
      />
    </Box>
  )
}
