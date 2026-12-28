import { useState } from 'react'
import { Outlet } from 'react-router'
import { Box, Drawer, IconButton } from '@mui/material'
import { ListIcon } from '@phosphor-icons/react'
import { SIDEBAR_WIDTH } from '../layout.ts'
import Sidebar from './Sidebar.tsx'

const drawerSx = {
  width: SIDEBAR_WIDTH,
  flexShrink: 0,
  '& .MuiDrawer-paper': {
    width: SIDEBAR_WIDTH,
    bgcolor: 'sidebar',
    backgroundImage: 'none',
  },
}

export default function Layout() {
  const [open, setOpen] = useState(false)

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Drawer variant="permanent" sx={{ ...drawerSx, display: { xs: 'none', md: 'block' } }}>
        <Sidebar />
      </Drawer>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        sx={{ ...drawerSx, display: { xs: 'block', md: 'none' } }}
      >
        <Sidebar onNavigate={() => setOpen(false)} />
      </Drawer>

      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          px: { xs: 2, md: 6 },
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
