import { useId, useState, type SubmitEvent } from 'react'
import { Alert, Button, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material'
import type { NewLink } from '../api/links.ts'
import CloudDialog from './CloudDialog.tsx'
import FormField from './FormField.tsx'

interface LinkDialogProps {
  onSave: (link: NewLink) => Promise<void>
  onClose: () => void
}

export default function LinkDialog({ onSave, onClose }: LinkDialogProps) {
  const titleId = useId()
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    setSaving(true)
    try {
      await onSave({ title, url })
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <CloudDialog open onClose={onClose} aria-labelledby={titleId}>
      <form onSubmit={handleSubmit}>
        <DialogTitle id={titleId}>Neuer Link</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <FormField label="Titel" value={title} onChange={setTitle} autoFocus />
            <FormField
              label="URL"
              value={url}
              onChange={setUrl}
              slotProps={{ htmlInput: { inputMode: 'url' } }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Abbrechen</Button>
          <Button
            type="submit"
            variant="contained"
            disabled={saving || !title.trim() || !url.trim()}
          >
            Hinzufügen
          </Button>
        </DialogActions>
      </form>
    </CloudDialog>
  )
}
