import { MenuItem, TextField } from '@mui/material'

interface SelectFieldProps<T extends string> {
  label: string
  value: T
  options: Record<T, string>
  onChange: (value: T) => void
}

export default function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: SelectFieldProps<T>) {
  return (
    <TextField
      select
      size="small"
      fullWidth
      required
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
    >
      {(Object.entries(options) as [T, string][]).map(([key, text]) => (
        <MenuItem key={key} value={key}>
          {text}
        </MenuItem>
      ))}
    </TextField>
  )
}
