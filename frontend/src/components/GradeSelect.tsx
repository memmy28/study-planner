import { MenuItem, TextField } from '@mui/material'
import { formatGrade } from '../format.ts'
import { POSSIBLE_GRADES } from '../labels.ts'

interface GradeSelectProps {
  label: string
  value: number | null
  onChange: (value: number | null) => void
}

export default function GradeSelect({ label, value, onChange }: GradeSelectProps) {
  return (
    <TextField
      select
      size="small"
      fullWidth
      label={label}
      value={value ?? ''}
      onChange={(event) => onChange(event.target.value === '' ? null : Number(event.target.value))}
    >
      <MenuItem value="">Keine Note</MenuItem>
      {POSSIBLE_GRADES.map((grade) => (
        <MenuItem key={grade} value={grade}>
          {formatGrade(grade)}
        </MenuItem>
      ))}
    </TextField>
  )
}
