import { darken, decomposeColor, getContrastRatio, lighten } from '@mui/material/styles'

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

const getChannel = (color: string) => decomposeColor(color).values.slice(0, 3).join(' ')

// Overrides the CSS variables of the theme, so that MUI components inside use the module color.
export function getModuleAccent(color: string) {
  const light = lighten(color, 0.2)
  const dark = darken(color, 0.3)
  return {
    '--mui-palette-primary-main': color,
    '--mui-palette-primary-mainChannel': getChannel(color),
    '--mui-palette-primary-light': light,
    '--mui-palette-primary-lightChannel': getChannel(light),
    '--mui-palette-primary-dark': dark,
    '--mui-palette-primary-darkChannel': getChannel(dark),
    '--mui-palette-primary-contrastText': getReadableTextColor(color),
  }
}
