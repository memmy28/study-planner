import { Box } from '@mui/material'
import { getContrastRatio, useColorScheme, useTheme } from '@mui/material/styles'
import FormField from './FormField.tsx'

const MIN_CONTRAST = 3 // WCAG minimum for graphical elements

interface ColorFieldProps {
  value: string
  onChange: (color: string) => void
}

export default function ColorField({ value, onChange }: ColorFieldProps) {
  const theme = useTheme()
  const { colorScheme = 'dark' } = useColorScheme()
  const background =
    theme.colorSchemes[colorScheme]?.palette.background.paper ?? theme.palette.background.paper
  const hasLowContrast = getContrastRatio(value, background) < MIN_CONTRAST

  return (
    <FormField
      label="Farbe"
      type="color"
      value={value}
      onChange={onChange}
      helperText={
        hasLowContrast && (
          <Box component="span" role="status" sx={{ color: 'warning.main' }}>
            Zu wenig Kontrast zum Hintergrund. Wähle eine{' '}
            {colorScheme === 'dark' ? 'hellere' : 'dunklere'} Farbe.
          </Box>
        )
      }
    />
  )
}
