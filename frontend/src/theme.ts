import { createTheme } from '@mui/material/styles'

declare module '@mui/material/styles' {
  interface CssThemeVariables {
    enabled: true
  }
  interface Palette {
    sidebar: string
  }
  interface PaletteOptions {
    sidebar?: string
  }
}

const headingFont = '"Metal Mania", system-ui, sans-serif'

const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: 'dark',
    primary: { main: '#E06161', contrastText: '#1c1c1e' },
    info: { main: '#E06161', contrastText: '#1c1c1e' },
    background: { default: '#1c1c1e', paper: '#2c2c2e' },
    text: { primary: '#f5f5f7', secondary: '#a1a1a6' },
    divider: '#3a3a3c',
    sidebar: '#262628',
  },
  typography: {
    fontFamily: '"Faculty Glyphic", system-ui, sans-serif',
    h1: { fontFamily: headingFont, fontSize: 'clamp(2.3rem, 6vw, 3.1rem)', fontWeight: 400 },
    h2: { fontFamily: headingFont, fontSize: '1.6rem', fontWeight: 400 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiPaper: { defaultProps: { elevation: 0 } },
    MuiTab: {
      styleOverrides: {
        root: { fontFamily: headingFont, fontSize: '1.7rem', fontWeight: 400 },
      },
    },
  },
})

export default theme
