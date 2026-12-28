import { useId, type ReactNode } from 'react'
import {
  Button,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  type SxProps,
} from '@mui/material'
import CloudDialog from './CloudDialog.tsx'

interface DeleteDialogProps {
  open: boolean
  name: string
  disabled?: boolean
  sx?: SxProps
  children: ReactNode
  onClose: () => void
  onDelete: () => void
}

export default function DeleteDialog({
  open,
  name,
  disabled,
  sx,
  children,
  onClose,
  onDelete,
}: DeleteDialogProps) {
  const titleId = useId()

  return (
    <CloudDialog open={open} onClose={onClose} sx={sx} aria-labelledby={titleId}>
      <DialogTitle id={titleId} sx={{ overflowWrap: 'anywhere' }}>
        {name} löschen?
      </DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ overflowWrap: 'anywhere' }}>{children}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} autoFocus>
          Abbrechen
        </Button>
        <Button
          color="error"
          variant="contained"
          disabled={disabled}
          onClick={() => {
            onClose()
            onDelete()
          }}
        >
          Löschen
        </Button>
      </DialogActions>
    </CloudDialog>
  )
}
