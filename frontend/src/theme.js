import { createTheme } from '@mui/material/styles'

// Change colors, fonts and rounding for the whole app here.
const theme = createTheme({
  palette: {
    primary: { main: '#4f46e5' },
    background: { default: '#f6f6fb' },
  },
  shape: { borderRadius: 10 },
})

export default theme
