import { useState } from 'react'
import { Link } from 'react-router'
import { Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip } from '@mui/material'
import { CaretDownIcon, PlusIcon } from '@phosphor-icons/react'
import { formatSemester, getSemesterPhase } from '../format.ts'
import { SEMESTER_PHASE_LABELS } from '../labels.ts'
import type { Semester } from '../types.ts'

interface SemesterMenuProps {
  studyCourseId: number
  semesters: Semester[]
  selectedId: number
  onSelect: (id: number) => void
}

export default function SemesterMenu({
  studyCourseId,
  semesters,
  selectedId,
  onSelect,
}: SemesterMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  return (
    <>
      <Tooltip title="Semester wechseln">
        <IconButton
          aria-label="Semester wechseln"
          aria-haspopup="menu"
          onClick={(event) => setAnchor(event.currentTarget)}
        >
          <CaretDownIcon size={20} />
        </IconButton>
      </Tooltip>
      <Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        {semesters.map((semester) => (
          <MenuItem
            key={semester.id}
            selected={semester.id === selectedId}
            onClick={() => {
              setAnchor(null)
              onSelect(semester.id)
            }}
          >
            <ListItemText
              primary={formatSemester(semester)}
              secondary={SEMESTER_PHASE_LABELS[getSemesterPhase(semester)]}
            />
          </MenuItem>
        ))}
        <Divider />
        <MenuItem component={Link} to={`/studium/${studyCourseId}/semester/neu`}>
          <ListItemIcon>
            <PlusIcon size={20} />
          </ListItemIcon>
          Neues Semester hinzufügen
        </MenuItem>
      </Menu>
    </>
  )
}
