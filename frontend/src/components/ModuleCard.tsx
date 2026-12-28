import { useState, type ReactNode } from 'react'
import { Link as RouterLink } from 'react-router'
import { Box, Chip, IconButton, Link, Paper, Typography } from '@mui/material'
import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { getModuleColors } from '../color.ts'
import { formatGrade, formatGradingPart, formatLecture } from '../format.ts'
import { compareByDate } from '../gradingParts.ts'
import {
  DAY_LABELS,
  GRADE_STATUS_LABELS,
  GRADING_PART_KIND_LABELS,
  MODULE_STATUS_LABELS,
} from '../labels.ts'
import type { Module } from '../types.ts'
import DeleteDialog from './DeleteDialog.tsx'

interface ModuleCardProps {
  module: Module
  detailed?: boolean
  onDelete: () => void
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <Typography component="dt" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Box component="dd" sx={{ m: 0, mb: { xs: 1, sm: 0 }, minWidth: 0, overflowWrap: 'anywhere' }}>
        {children}
      </Box>
    </>
  )
}

export default function ModuleCard({ module, detailed, onDelete }: ModuleCardProps) {
  const [confirming, setConfirming] = useState(false)
  const { name, color, status, professor } = module

  const days = Object.keys(DAY_LABELS)
  const lectures = module.lectures.toSorted(
    (a, b) =>
      days.indexOf(a.day) - days.indexOf(b.day) || a.startTime.localeCompare(b.startTime),
  )
  const parts = module.grades
    .flatMap((grade) => grade.parts.map((part) => ({ ...part, status: grade.status })))
    .toSorted(compareByDate)
  const finalGrades = module.grades.flatMap(({ finalGrade }) => finalGrade ?? [])

  return (
    <Paper component="article" sx={{ p: 2, borderLeft: `4px solid ${color}` }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography component="h3" sx={{ fontWeight: 600, overflowWrap: 'anywhere', minWidth: 0 }}>
          {detailed ? (
            name
          ) : (
            <Link
              component={RouterLink}
              to={`/modul/${module.id}`}
              underline="hover"
              sx={{ color: 'text.primary' }}
            >
              {name}
            </Link>
          )}
        </Typography>
        <Chip size="small" label={MODULE_STATUS_LABELS[status]} />
        <IconButton
          component={RouterLink}
          to={`/modul/${module.id}/bearbeiten`}
          aria-label={`${name} bearbeiten`}
          sx={{ ml: 'auto' }}
        >
          <PencilSimpleIcon size={20} />
        </IconButton>
        <IconButton aria-label={`${name} löschen`} onClick={() => setConfirming(true)}>
          <TrashIcon size={20} />
        </IconButton>
      </Box>

      <Box
        component="dl"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '170px 1fr' },
          rowGap: { xs: 0, sm: 0.75 },
          columnGap: 2,
          m: 0,
          mt: 1.5,
        }}
      >
        <Row label="Professor:">{professor?.name ?? '–'}</Row>
        <Row label="Mail:">
          {professor?.mail ? <Link href={`mailto:${professor.mail}`}>{professor.mail}</Link> : '–'}
        </Row>
        {detailed && professor?.consultationHours && (
          <Row label="Sprechzeiten:">{professor.consultationHours}</Row>
        )}
        <Row label="Vorlesungen:">
          {lectures.length === 0 && '–'}
          {lectures.map((lecture) => (
            <Box key={lecture.id}>
              <Typography>{formatLecture(lecture)}</Typography>
              {detailed && lecture.additionalInformation && (
                <Typography variant="body2" sx={{ color: 'text.secondary', whiteSpace: 'pre-line' }}>
                  {lecture.additionalInformation}
                </Typography>
              )}
            </Box>
          ))}
        </Row>
        <Row label="Leistungsnachweise:">
          {parts.length === 0 && '–'}
          {parts.map((part) => (
            <Box
              key={part.id}
              sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 0.5 }}
            >
              <Typography>{formatGradingPart(part)}</Typography>
              <Chip
                size="small"
                label={GRADING_PART_KIND_LABELS[part.kind]}
                sx={getModuleColors(color)}
              />
              <Chip
                size="small"
                label={
                  part.partlyGrade === null
                    ? GRADE_STATUS_LABELS[part.status]
                    : `${GRADE_STATUS_LABELS[part.status]} (${formatGrade(part.partlyGrade)})`
                }
              />
            </Box>
          ))}
        </Row>
        {finalGrades.length > 0 && (
          <Row label="Endnote:">{finalGrades.map(formatGrade).join(' / ')}</Row>
        )}
      </Box>

      <DeleteDialog
        open={confirming}
        name={name}
        onClose={() => setConfirming(false)}
        onDelete={onDelete}
      >
        Das Modul wird mit allen Vorlesungen, Leistungsnachweisen und Noten dauerhaft gelöscht. Das
        kannst du nicht rückgängig machen.
      </DeleteDialog>
    </Paper>
  )
}
