import { useId, type ReactNode } from 'react'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'

interface DeleteDialogProps {
  open: boolean
  name: string
  disabled?: boolean
  children: ReactNode
  onClose: () => void
  onDelete: () => void
}

export default function DeleteDialog({
  open,
  name,
  disabled,
  children,
  onClose,
  onDelete,
}: DeleteDialogProps) {
  const titleId = useId()

  return (
    <Dialog open={open} onClose={onClose} aria-labelledby={titleId}>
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
    </Dialog>
  )
}
