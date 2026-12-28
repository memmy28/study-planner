import { useState } from 'react'
import { Outlet } from 'react-router'
import { Box, Drawer, IconButton } from '@mui/material'
import { ListIcon } from '@phosphor-icons/react'
import Sidebar from './Sidebar.tsx'

const sidebarWidth = 250

const drawerSx = {
  width: sidebarWidth,
  flexShrink: 0,
  '& .MuiDrawer-paper': {
    width: sidebarWidth,
    bgcolor: 'sidebar',
    backgroundImage: 'none',
  },
}

// The frame around every page: sidebar on the left, page on the right.
export default function Layout() {
  const [open, setOpen] = useState(false) // only used on small screens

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

      <Box component="main" sx={{ flex: 1, minWidth: 0, px: { xs: 2, md: 6 }, py: { xs: 2, md: 5 } }}>
        <IconButton
          aria-label="Menü öffnen"
          edge="start"
          onClick={() => setOpen(true)}
          sx={{ display: { md: 'none' }, mb: 1 }}
        >
          <ListIcon />
        </IconButton>
        <Box sx={{ maxWidth: 860 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}
