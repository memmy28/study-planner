import type { CSSProperties, ReactNode } from 'react'
import { Box, GlobalStyles } from '@mui/material'
import { getModuleAccent } from '../color.ts'

// Menus, dialogs and tooltips are rendered outside of the page, next to those of the sidebar.
const PAGE_OVERLAYS =
  'body > .MuiModal-root:not(.MuiDrawer-root, .app-menu), body > .MuiPopper-root'

export default function ModuleAccent({
  color,
  children,
}: {
  color?: string
  children: ReactNode
}) {
  const accent = color ? getModuleAccent(color) : undefined

  return (
    <Box style={accent as CSSProperties} sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {accent && <GlobalStyles styles={{ [PAGE_OVERLAYS]: accent }} />}
      {children}
    </Box>
  )
}
