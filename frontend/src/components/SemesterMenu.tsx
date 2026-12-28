import { useState } from 'react'
import { Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip } from '@mui/material'
import { CaretDownIcon, PlusIcon } from '@phosphor-icons/react'
import { createSemester } from '../api/semesters.ts'
import { formatSemester, getSemesterPhase } from '../format.ts'
import { SEMESTER_PHASE_LABELS } from '../labels.ts'
import type { StudyCourse } from '../types.ts'
import SemesterDialog from './SemesterDialog.tsx'

interface SemesterMenuProps {
  studyCourse: StudyCourse
  selectedId: number
  onSelect: (id: number) => void
}

export default function SemesterMenu({ studyCourse, selectedId, onSelect }: SemesterMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [adding, setAdding] = useState(false)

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
        {studyCourse.semesters.map((semester) => (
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
        <MenuItem
          onClick={() => {
            setAnchor(null)
            setAdding(true)
          }}
        >
          <ListItemIcon>
            <PlusIcon size={20} />
          </ListItemIcon>
          Neues Semester hinzufügen
        </MenuItem>
      </Menu>
      {adding && (
        <SemesterDialog
          onSave={(semester) => createSemester(studyCourse.id, semester)}
          onClose={() => setAdding(false)}
        />
      )}
    </>
  )
}
