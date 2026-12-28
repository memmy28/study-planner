import { useState, type ReactNode, type SubmitEvent } from 'react'
import { Alert, Box, Button, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { formatSemester } from '../format.ts'
import { MODULE_STATUS_LABELS } from '../labels.ts'
import type { ModuleInput, Professor, Semester } from '../types.ts'
import ColorField from './ColorField.tsx'
import FieldGrid from './FieldGrid.tsx'
import FormField from './FormField.tsx'
import GradesSection from './GradesSection.tsx'
import LecturesSection from './LecturesSection.tsx'
import ProfessorFields from './ProfessorFields.tsx'
import SelectField from './SelectField.tsx'

interface ModuleFormProps {
  initialModule: ModuleInput
  professors: Professor[]
  semesters: Semester[]
  submitLabel: string
  onColorChange: (color: string) => void
  onSubmit: (module: ModuleInput) => Promise<void>
  onCancel: () => void
}

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box component="section">
      <Typography variant="h2" sx={{ mb: 2 }}>
        {title}
      </Typography>
      {children}
    </Box>
  )
}

export default function ModuleForm({
  initialModule,
  professors,
  semesters,
  submitLabel,
  onColorChange,
  onSubmit,
  onCancel,
}: ModuleFormProps) {
  const [module, setModule] = useState(initialModule)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const update = (changes: Partial<ModuleInput>) => setModule({ ...module, ...changes })

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    setSaving(true)
    try {
      await onSubmit(module)
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <Stack component="form" onSubmit={handleSubmit} spacing={4}>
      <FormSection title="Allgemein">
        <FieldGrid>
          <FormField
            label="Name des Moduls"
            value={module.name}
            onChange={(name) => update({ name })}
            required
          />
          <SelectField
            label="Status"
            value={module.status}
            options={MODULE_STATUS_LABELS}
            onChange={(status) => update({ status })}
          />
          <TextField
            select
            size="small"
            fullWidth
            required
            label="Semester"
            value={module.semesterIds}
            onChange={(event) => update({ semesterIds: event.target.value as unknown as number[] })}
            slotProps={{ select: { multiple: true } }}
          >
            {semesters.map((semester) => (
              <MenuItem key={semester.id} value={semester.id}>
                {formatSemester(semester)}
              </MenuItem>
            ))}
          </TextField>
          <ColorField
            value={module.color}
            onChange={(color) => {
              update({ color })
              onColorChange(color)
            }}
          />
        </FieldGrid>
      </FormSection>

      <FormSection title="Professor">
        <ProfessorFields
          professor={module.professor}
          professors={professors}
          onChange={(professor) => update({ professor })}
        />
      </FormSection>

      <FormSection title="Vorlesungen">
        <LecturesSection
          lectures={module.lectures}
          onChange={(lectures) => update({ lectures })}
        />
      </FormSection>

      <FormSection title="Leistungsnachweise">
        <GradesSection grades={module.grades} onChange={(grades) => update({ grades })} />
      </FormSection>

      {error && <Alert severity="error">{error}</Alert>}

      <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'flex-end' }}>
        <Button onClick={onCancel}>Abbrechen</Button>
        <Button type="submit" variant="contained" disabled={saving}>
          {submitLabel}
        </Button>
      </Stack>
    </Stack>
  )
}
