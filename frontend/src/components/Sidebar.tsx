import { useState, type ElementType, type MouseEvent } from 'react'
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
import type { SxProps, Theme } from '@mui/material/styles'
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
import StarIcon from './StarIcon.tsx'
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

const smallStars = [
  { size: 15, top: -10, left: 0, rotate: -14 },
  { size: 10, top: 5, left: 13, rotate: 20 },
  { size: 12, top: -7, left: 27, rotate: 8 },
]

const randomOffset = (max: number) => (Math.random() * 2 - 1) * max

const createStarStyles = (maxAngle = 0, maxShift = 0) => ({
  big: { rotate: `${-10 + randomOffset(maxAngle)}deg` },
  small: smallStars.map(({ rotate }) => ({
    rotate: `${rotate + randomOffset(maxAngle * 2)}deg`,
    translate: `${randomOffset(maxShift)}px ${randomOffset(maxShift)}px`,
  })),
})

const starItemSx: SxProps<Theme> = {
  py: 0.5,
  '&, &:hover, &.Mui-focusVisible': { bgcolor: 'transparent' },
  '& .MuiListItemIcon-root': {
    position: 'relative',
    minWidth: 42,
    color: 'primary.main',
    '& svg': { position: 'relative' },
  },
  '& .MuiListItemText-root': { flex: 'none' },
  '& .star, & .small-star': {
    color: 'primary.main',
    opacity: 0,
    scale: '0',
    transition:
      'scale 250ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 150ms, rotate 250ms, translate 250ms',
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  },
  '&:hover .star, &.Mui-focusVisible .star': { opacity: 0.3, scale: '1' },
  '&:hover .small-star, &.Mui-focusVisible .small-star, &.active .small-star': {
    opacity: 1,
    scale: '1',
  },
  '&.active .star': { opacity: 1, scale: '1' },
  '&.active .MuiListItemIcon-root': { color: 'primary.contrastText' },
  '&.Mui-focusVisible .MuiListItemText-primary': {
    textDecoration: 'underline',
    textUnderlineOffset: 4,
  },
}

function SidebarItem({ label, icon: Icon, ...buttonProps }: SidebarItemProps) {
  const [starStyles, setStarStyles] = useState(() => createStarStyles())

  function shuffleStars(event: MouseEvent<HTMLElement>) {
    const isCurrentPage = event.currentTarget.classList.contains('active')
    if (!isCurrentPage) setStarStyles(createStarStyles(18, 3))
  }

  return (
    <ListItem disablePadding>
      <ListItemButton
        {...buttonProps}
        disableRipple
        onMouseEnter={shuffleStars}
        sx={starItemSx}
      >
        <ListItemIcon>
          <Box
            className="star"
            aria-hidden
            style={starStyles.big}
            sx={{ position: 'absolute', top: -25, left: -24, display: 'flex' }}
          >
            <StarIcon size={68} />
          </Box>
          <Icon size={20} />
        </ListItemIcon>
        <ListItemText primary={label} slotProps={{ primary: { sx: { fontSize: 15 } } }} />
        <Box aria-hidden sx={{ position: 'relative', ml: 1.25 }}>
          {smallStars.map(({ size, top, left }, index) => (
            <Box
              key={left}
              className="small-star"
              style={starStyles.small[index]}
              sx={{ position: 'absolute', top, left, display: 'flex' }}
            >
              <StarIcon size={size} />
            </Box>
          ))}
        </Box>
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

      <List disablePadding sx={{ display: 'grid', gap: 2 }}>
        {(user.studyCourse ? mainLinks : setupLinks).map((link) => (
          <SidebarItem
            key={link.to}
            {...link}
            {...linkProps}
            className={link.to === '/module' && isModuleSubpage ? 'active' : undefined}
          />
        ))}
      </List>

      <List disablePadding sx={{ display: 'grid', gap: 2, mt: 'auto', mb: 2 }}>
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
