import { useState } from 'react'
import { Link } from 'react-router'
import { Box, Button, Chip, Stack, Typography } from '@mui/material'
import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { formatSemesterShort, getSemesterPhase, type SemesterPhase } from '../format.ts'
import type { Module, Semester } from '../types.ts'
import HeadingRow from './HeadingRow.tsx'
import ModuleCard from './ModuleCard.tsx'
import SemesterDeleteDialog from './SemesterDeleteDialog.tsx'

const PHASE_LABELS: Record<SemesterPhase, string> = {
  current: 'Aktuelles Semester',
  upcoming: 'Zukünftig',
  past: 'Abgeschlossen',
}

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
  const name = formatSemesterShort(semester)
  const phase = getSemesterPhase(semester)
  const isCurrent = phase === 'current'

  return (
    <Box component="section" sx={{ mt: 4 }}>
      <HeadingRow
        variant="h2"
        title={name}
        badge={
          <Chip
            size="small"
            label={PHASE_LABELS[phase]}
            color={isCurrent ? 'primary' : 'default'}
          />
        }
      >
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {isCurrent && (
            <>
              <Button
                variant="outlined"
                startIcon={<TrashIcon />}
                onClick={() => setConfirming(true)}
              >
                Löschen
              </Button>
              <Button
                component={Link}
                to={`/semester/${semester.id}`}
                variant="outlined"
                startIcon={<PencilSimpleIcon />}
              >
                Bearbeiten
              </Button>
            </>
          )}
          <Button
            component={Link}
            to={`/semester/${semester.id}/modul/neu`}
            variant="outlined"
            startIcon={<PlusIcon />}
          >
            Neues Modul hinzufügen
          </Button>
        </Box>
      </HeadingRow>

      <Stack spacing={2} sx={{ mt: 2 }}>
        {modules.length === 0 && (
          <Typography sx={{ color: 'text.secondary' }}>
            Noch keine Module für {name} vorhanden.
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
