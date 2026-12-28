import { Box } from '@mui/material'
import { getContrastRatio, useTheme } from '@mui/material/styles'
import FormField from './FormField.tsx'

const MIN_CONTRAST = 3 // WCAG minimum for graphical elements

interface ColorFieldProps {
  value: string
  onChange: (color: string) => void
}

export default function ColorField({ value, onChange }: ColorFieldProps) {
  const theme = useTheme()
  const hasLowContrast = getContrastRatio(value, theme.palette.background.paper) < MIN_CONTRAST

  return (
    <FormField
      label="Farbe"
      type="color"
      value={value}
      onChange={onChange}
      helperText={
        hasLowContrast && (
          <Box component="span" role="status" sx={{ color: 'warning.main' }}>
            Zu wenig Kontrast zum Hintergrund. Wähle eine hellere Farbe.
          </Box>
        )
      }
    />
  )
}
