import { useState, type ElementType } from 'react'
import { NavLink, useLocation } from 'react-router'
import {
  Alert,
  Box,
  List,
  ListItem,
  ListItemButton,
  type ListItemButtonProps,
  ListItemIcon,
  ListItemText,
  Snackbar,
} from '@mui/material'
import {
  BooksIcon,
  CheckSquareIcon,
  GearIcon,
  GraduationCapIcon,
  HouseIcon,
  SignOutIcon,
  type Icon as IconType,
} from '@phosphor-icons/react'
import { useAuth, useUser } from '../auth/useAuth.ts'
import { SIDEBAR_WIDTH } from '../layout.ts'
import StudyCourseSwitcher from './StudyCourseSwitcher.tsx'

const setupLinks = [{ label: 'Studiengang', to: '/studiengang', icon: GraduationCapIcon }]

const mainLinks = [
  { label: 'Übersicht', to: '/', icon: HouseIcon },
  { label: 'Module', to: '/module', icon: BooksIcon },
  { label: 'ToDo-Liste', to: '/todo', icon: CheckSquareIcon },
]

type SidebarItemProps = ListItemButtonProps<
  ElementType,
  { label: string; icon: IconType; component?: ElementType }
>

function SidebarItem({ label, icon: Icon, ...buttonProps }: SidebarItemProps) {
  return (
    <ListItem disablePadding>
      <ListItemButton
        {...buttonProps}
        sx={{
          borderRadius: 1,
          py: 0.5,
          '& .MuiListItemIcon-root': { minWidth: 32, color: 'primary.main' },
          '&.active': { bgcolor: 'action.selected' },
        }}
      >
        <ListItemIcon>
          <Icon size={20} />
        </ListItemIcon>
        <ListItemText primary={label} slotProps={{ primary: { sx: { fontSize: 15 } } }} />
      </ListItemButton>
    </ListItem>
  )
}

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const user = useUser()
  const { logout } = useAuth()
  const { pathname } = useLocation()
  const isModuleSubpage = /^\/(modul|semester)\//.test(pathname)
  const [error, setError] = useState('')

  const linkProps = { component: NavLink, end: true, onClick: onNavigate }

  return (
    <Box
      component="nav"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        width: SIDEBAR_WIDTH,
        height: '100%',
        p: 1.5,
        overflowY: 'auto',
        bgcolor: 'sidebar',
        pointerEvents: 'auto',
      }}
    >
      <StudyCourseSwitcher onNavigate={onNavigate} onError={setError} />

      <List disablePadding>
        {(user.studyCourse ? mainLinks : setupLinks).map((link) => (
          <SidebarItem
            key={link.to}
            {...link}
            {...linkProps}
            className={link.to === '/module' && isModuleSubpage ? 'active' : undefined}
          />
        ))}
      </List>

      <List disablePadding sx={{ mt: 'auto' }}>
        {user.studyCourse && (
          <SidebarItem
            label="Mein Studium"
            to="/studium"
            icon={GraduationCapIcon}
            {...linkProps}
          />
        )}
        <SidebarItem label="Einstellungen" to="/einstellungen" icon={GearIcon} {...linkProps} />
        <SidebarItem
          label="Logout"
          icon={SignOutIcon}
          onClick={() => logout().catch((err: Error) => setError(err.message))}
        />
      </List>

      <Snackbar open={Boolean(error)} autoHideDuration={6000} onClose={() => setError('')}>
        <Alert severity="error">{error}</Alert>
      </Snackbar>
    </Box>
  )
}
