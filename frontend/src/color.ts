import { getContrastRatio } from '@mui/material/styles'

const LIGHT_TEXT = '#ffffff'
const DARK_TEXT = '#1c1c1e'

export const getReadableTextColor = (background: string) =>
  getContrastRatio(LIGHT_TEXT, background) > getContrastRatio(DARK_TEXT, background)
    ? LIGHT_TEXT
    : DARK_TEXT

export const getModuleColors = (color: string) => ({
  bgcolor: color,
  color: getReadableTextColor(color),
})
