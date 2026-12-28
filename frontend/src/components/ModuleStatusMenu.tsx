import { useState } from 'react'
import { Box, Chip, Menu, MenuItem } from '@mui/material'
import { CaretDownIcon } from '@phosphor-icons/react'
import { MODULE_STATUS_LABELS } from '../labels.ts'
import type { ModuleStatus } from '../types.ts'

interface ModuleStatusMenuProps {
  status: ModuleStatus
  onChange: (status: ModuleStatus) => void
}

export default function ModuleStatusMenu({ status, onChange }: ModuleStatusMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  return (
    <>
      <Chip
        label={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            {MODULE_STATUS_LABELS[status]}
            <CaretDownIcon size={14} aria-hidden />
          </Box>
        }
        aria-label={`Status: ${MODULE_STATUS_LABELS[status]}, ändern`}
        aria-haspopup="menu"
        onClick={(event) => setAnchor(event.currentTarget)}
      />
      <Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        {(Object.keys(MODULE_STATUS_LABELS) as ModuleStatus[]).map((value) => (
          <MenuItem
            key={value}
            selected={value === status}
            onClick={() => {
              setAnchor(null)
              if (value !== status) onChange(value)
            }}
          >
            {MODULE_STATUS_LABELS[value]}
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}
