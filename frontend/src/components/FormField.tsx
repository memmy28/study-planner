import { TextField, type TextFieldProps } from '@mui/material'

type FormFieldProps = Omit<TextFieldProps, 'onChange'> & {
  value: string
  onChange: (value: string) => void
}

export default function FormField({ onChange, ...props }: FormFieldProps) {
  return (
    <TextField
      size="small"
      fullWidth
      onChange={(event) => onChange(event.target.value)}
      slotProps={{ inputLabel: props.type ? { shrink: true } : undefined }}
      {...props}
    />
  )
}
