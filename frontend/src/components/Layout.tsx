import { useState } from 'react'
import { Outlet } from 'react-router'
import { Box, Drawer, IconButton } from '@mui/material'
import { ListIcon } from '@phosphor-icons/react'
import { CLOUD_EDGE_WIDTH, SIDEBAR_WIDTH } from '../layout.ts'
import CloudEdge from './CloudEdge.tsx'
import Sidebar from './Sidebar.tsx'
import StarIcon from './StarIcon.tsx'

const drawerSx = {
  width: SIDEBAR_WIDTH,
  flexShrink: 0,
  '& .MuiDrawer-paper': {
    width: SIDEBAR_WIDTH + CLOUD_EDGE_WIDTH,
    overflow: 'hidden',
    border: 0,
    boxShadow: 'none',
    background: 'none',
    // Clicks between the clouds have to reach the page behind them.
    pointerEvents: 'none',
  },
}

export default function Layout() {
  const [open, setOpen] = useState(false)

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Box
        aria-hidden
        sx={{
          position: 'fixed',
          top: '-24vmin',
          right: '-30vmin',
          zIndex: -1,
          display: 'flex',
          rotate: '20deg',
          // Weaker than the cards, so that they stay visible in front of the star.
          color: (theme) =>
            `color-mix(in srgb, ${theme.vars.palette.background.paper} 60%, ${theme.vars.palette.background.default})`,
        }}
      >
        <StarIcon size="110vmin" />
      </Box>
      <Drawer variant="permanent" sx={{ ...drawerSx, display: { xs: 'none', md: 'block' } }}>
        <Sidebar />
        <CloudEdge />
      </Drawer>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        sx={{ ...drawerSx, display: { xs: 'block', md: 'none' } }}
      >
        <Sidebar onNavigate={() => setOpen(false)} />
        <CloudEdge />
      </Drawer>

      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          pl: { xs: 2, md: 8 },
          pr: { xs: 2, md: 6 },
          py: { xs: 2, md: 5 },
        }}
      >
        <IconButton
          aria-label="Menü öffnen"
          edge="start"
          onClick={() => setOpen(true)}
          sx={{ display: { md: 'none' }, alignSelf: 'flex-start', mb: 1 }}
        >
          <ListIcon />
        </IconButton>
        <Outlet />
      </Box>
    </Box>
  )
}
