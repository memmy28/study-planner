import { MenuItem, Stack, TextField } from '@mui/material'
import type { Professor } from '../types.ts'
import FieldGrid from './FieldGrid.tsx'
import FormField from './FormField.tsx'

const NONE = 'none'
const NEW = 'new'

interface ProfessorFieldsProps {
  professor: Professor | null
  professors: Professor[]
  onChange: (professor: Professor | null) => void
}

export default function ProfessorFields({ professor, professors, onChange }: ProfessorFieldsProps) {
  function handleSelect(value: string) {
    if (value === NONE) onChange(null)
    else if (value === NEW) onChange({ id: null, name: '', mail: '', consultationHours: '' })
    else onChange(professors.find(({ id }) => String(id) === value) ?? null)
  }

  return (
    <Stack spacing={2}>
      <TextField
        select
        size="small"
        fullWidth
        label="Professor auswählen"
        value={professor ? (professor.id ?? NEW) : NONE}
        onChange={(event) => handleSelect(String(event.target.value))}
        helperText={professor?.id ? 'Änderungen gelten für alle Module dieses Professors.' : undefined}
      >
        <MenuItem value={NONE}>Kein Professor</MenuItem>
        {professors.map(({ id, name }) => (
          <MenuItem key={id} value={id ?? NEW}>
            {name}
          </MenuItem>
        ))}
        <MenuItem value={NEW}>Neuen Professor anlegen</MenuItem>
      </TextField>
      {professor && (
        <FieldGrid>
          <FormField
            label="Name des Professors"
            value={professor.name}
            onChange={(name) => onChange({ ...professor, name })}
            required
          />
          <FormField
            label="Mail"
            type="email"
            value={professor.mail}
            onChange={(mail) => onChange({ ...professor, mail })}
          />
          <FormField
            label="Sprechzeiten"
            value={professor.consultationHours}
            onChange={(consultationHours) => onChange({ ...professor, consultationHours })}
          />
        </FieldGrid>
      )}
    </Stack>
  )
}
