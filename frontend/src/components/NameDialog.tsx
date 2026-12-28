import { useId, useState, type SubmitEvent } from 'react'
import { Button, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import CloudDialog from './CloudDialog.tsx'
import FormField from './FormField.tsx'

interface NameDialogProps {
  title: string
  initialName?: string
  onClose: () => void
  onSubmit: (name: string) => void
}

export default function NameDialog({
  title,
  initialName = '',
  onClose,
  onSubmit,
}: NameDialogProps) {
  const titleId = useId()
  const [name, setName] = useState(initialName)

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    onClose()
    onSubmit(name.trim())
  }

  return (
    <CloudDialog open onClose={onClose} aria-labelledby={titleId}>
      <form onSubmit={handleSubmit}>
        <DialogTitle id={titleId}>{title}</DialogTitle>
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
    </CloudDialog>
  )
}
