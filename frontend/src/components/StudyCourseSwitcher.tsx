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
import { CaretDownIcon, CheckIcon, GearSixIcon, NotebookIcon } from '@phosphor-icons/react'
import { activateStudyCourse } from '../api/studyCourses.ts'
import { useAuth, useUser } from '../auth/useAuth.ts'
import { formatPossessive } from '../format.ts'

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
        disabled={!studyCourse}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{
          gap: 1.25,
          px: 1,
          py: 1,
          mb: 1,
          borderRadius: 1,
          textAlign: 'left',
          '&:hover, &.Mui-focusVisible': { bgcolor: 'action.hover' },
        }}
      >
        <Box
          sx={{
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
            width: 34,
            height: 34,
            borderRadius: 1,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
          }}
        >
          <NotebookIcon size={22} weight="fill" />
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
        slotProps={{ paper: { sx: { width: 300, mt: 0.5, borderRadius: 2 } } }}
      >
        {activeFirst.map((course) => {
          const active = course.id === studyCourse?.id
          return (
            <MenuItem
              key={course.id}
              selected={active}
              onClick={() => switchTo(course.id)}
              sx={{ gap: 1.5, py: 1.25, whiteSpace: 'normal' }}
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
              {active && <CheckIcon size={18} style={{ flexShrink: 0 }} />}
            </MenuItem>
          )
        })}
        <Divider />
        <MenuItem
          component={Link}
          to="/studium"
          onClick={() => {
            closeMenu()
            onNavigate?.()
          }}
          sx={{ gap: 1.5, py: 1.25 }}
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
