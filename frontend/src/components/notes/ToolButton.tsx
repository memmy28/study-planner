import type { ReactNode } from 'react'
import { IconButton, Tooltip } from '@mui/material'

interface ToolButtonProps {
  label: string
  active?: boolean
  disabled?: boolean
  children: ReactNode
  onClick: () => void
}

export default function ToolButton({
  label,
  active,
  disabled,
  children,
  onClick,
}: ToolButtonProps) {
  return (
    <Tooltip title={label}>
      <span>
        <IconButton
          size="small"
          aria-label={label}
          aria-pressed={active}
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onClick}
          sx={active ? { color: 'primary.main', bgcolor: 'action.selected' } : undefined}
        >
          {children}
        </IconButton>
      </span>
    </Tooltip>
  )
}
