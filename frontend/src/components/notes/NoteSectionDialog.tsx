import { useId, useState, type SubmitEvent } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import FormField from '../FormField.tsx'

interface NoteSectionDialogProps {
  initialName: string
  onClose: () => void
  onSubmit: (name: string) => void
}

export default function NoteSectionDialog({
  initialName,
  onClose,
  onSubmit,
}: NoteSectionDialogProps) {
  const titleId = useId()
  const [name, setName] = useState(initialName)

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    onClose()
    onSubmit(name.trim())
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" aria-labelledby={titleId}>
      <form onSubmit={handleSubmit}>
        <DialogTitle id={titleId}>
          {initialName ? 'Notizbereich umbenennen' : 'Neuer Notizbereich'}
        </DialogTitle>
        <DialogContent>
          <FormField label="Name" value={name} onChange={setName} autoFocus sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Abbrechen</Button>
          <Button type="submit" variant="contained" disabled={!name.trim()}>
            {initialName ? 'Speichern' : 'Hinzufügen'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
