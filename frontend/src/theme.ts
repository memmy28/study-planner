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
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: {
    dark: {
      palette: {
        primary: { main: '#E06161', contrastText: '#1c1c1e' },
        info: { main: '#E06161', contrastText: '#1c1c1e' },
        background: { default: '#1c1c1e', paper: '#2c2c2e' },
        text: { primary: '#f5f5f7', secondary: '#a1a1a6' },
        divider: '#3a3a3c',
        sidebar: '#262628',
      },
    },
    light: {
      palette: {
        primary: { main: '#b05050', contrastText: '#ffffff' },
        info: { main: '#b05050', contrastText: '#ffffff' },
        background: { default: '#ffffff', paper: '#f5f5f7' },
        text: { primary: '#1d1d1f', secondary: '#6e6e73' },
        divider: '#e0e0e3',
        sidebar: '#f2f2f4',
      },
    },
  },
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif',
    h1: { fontFamily: headingFont, fontSize: 'clamp(2.3rem, 6vw, 3.1rem)', fontWeight: 400 },
    h2: { fontFamily: headingFont, fontSize: '1.4rem', fontWeight: 400 },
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
