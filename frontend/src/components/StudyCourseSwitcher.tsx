import { useState } from 'react'
import { Link } from 'react-router'
import {
  Avatar,
  Box,
  ButtonBase,
  Divider,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from '@mui/material'
import { CaretDownIcon, GearSixIcon } from '@phosphor-icons/react'
import { activateStudyCourse } from '../api/studyCourses.ts'
import { useAuth, useUser } from '../auth/useAuth.ts'
import { formatPossessive } from '../format.ts'
import CloudMenuSurface from './CloudMenuSurface.tsx'
import StarIcon from './StarIcon.tsx'
import { CLOUD_PADDING } from './cloudPath.ts'

const menuItemSx = { gap: 1.5, px: `${CLOUD_PADDING.left + 20}px`, py: 1.25 }

interface StudyCourseSwitcherProps {
  onNavigate?: () => void
  onError: (message: string) => void
}

export default function StudyCourseSwitcher({ onNavigate, onError }: StudyCourseSwitcherProps) {
  const { displayName, studyCourse, studyCourses } = useUser()
  const { updateUser } = useAuth()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  const closeMenu = () => setAnchor(null)

  const activeFirst = [...studyCourses].sort(
    (a, b) => Number(b.id === studyCourse?.id) - Number(a.id === studyCourse?.id),
  )

  async function switchTo(id: number) {
    closeMenu()
    if (id === studyCourse?.id) return
    try {
      updateUser(await activateStudyCourse(id))
    } catch (err) {
      onError((err as Error).message)
    }
  }

  return (
    <>
      <ButtonBase
        disableRipple
        disabled={!studyCourse}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{
          gap: 1,
          px: 0.5,
          py: 1,
          mb: 3,
          textAlign: 'left',
          '& .logo': {
            transition: 'rotate 250ms cubic-bezier(0.34, 1.56, 0.64, 1)',
            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
          },
          '&:hover .logo, &.Mui-focusVisible .logo': { rotate: '18deg' },
          '&.Mui-focusVisible .MuiTypography-root': {
            textDecoration: 'underline',
            textUnderlineOffset: 4,
          },
        }}
      >
        <Box
          className="logo"
          aria-hidden
          sx={{ display: 'flex', flexShrink: 0, rotate: '-12deg', color: 'primary.main' }}
        >
          <StarIcon size={46} />
        </Box>
        <Typography
          variant="h2"
          component="span"
          sx={{ flex: 1, fontSize: '1.15rem', lineHeight: 1.15, minWidth: 0, overflowWrap: 'anywhere' }}
        >
          {formatPossessive(displayName)} {studyCourse?.name ?? 'Workspace'}
        </Typography>
        {studyCourse && <CaretDownIcon size={16} style={{ flexShrink: 0 }} />}
      </ButtonBase>

      <Menu
        className="app-menu"
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={closeMenu}
        slotProps={{
          paper: {
            component: CloudMenuSurface,
            sx: {
              display: 'flex',
              flexDirection: 'column',
              width: 340,
              mt: '-36px',
              overflow: 'visible',
              background: 'none',
              boxShadow: 'none',
            },
          },
          list: { sx: { minHeight: 0, overflowY: 'auto', p: 0 } },
        }}
      >
        {activeFirst.map((course, index) => {
          const active = course.id === studyCourse?.id
          return (
            <MenuItem
              key={course.id}
              selected={active}
              onClick={() => switchTo(course.id)}
              sx={{
                ...menuItemSx,
                ...(index === 0 && { pt: `${CLOUD_PADDING.top + 8}px` }),
                whiteSpace: 'normal',
              }}
            >
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  typography: 'h2',
                  lineHeight: 1,
                  ...(active && { bgcolor: 'primary.main', color: 'primary.contrastText' }),
                }}
              >
                {course.name[0].toUpperCase()}
              </Avatar>
              <ListItemText
                primary={course.name}
                secondary={active ? 'Aktiver Studiengang' : undefined}
                sx={{ overflowWrap: 'anywhere' }}
              />
              {active && (
                <Box
                  aria-hidden
                  sx={{ display: 'flex', flexShrink: 0, rotate: '-12deg', color: 'primary.main' }}
                >
                  <StarIcon size={22} />
                </Box>
              )}
            </MenuItem>
          )
        })}
        <Divider sx={{ '&&': { my: 0 } }} />
        <MenuItem
          component={Link}
          to="/studium"
          onClick={() => {
            closeMenu()
            onNavigate?.()
          }}
          sx={{ ...menuItemSx, pb: `${CLOUD_PADDING.bottom + 14}px` }}
        >
          <ListItemIcon sx={{ justifyContent: 'center', width: 36 }}>
            <GearSixIcon size={20} />
          </ListItemIcon>
          <ListItemText primary="Studiengänge verwalten" />
        </MenuItem>
      </Menu>
    </>
  )
}
