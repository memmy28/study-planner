import { useId, useState, type ChangeEvent, type SubmitEvent } from 'react'
import {
  Alert,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material'
import type { SemesterInput } from '../api/semesters.ts'
import { useAuth } from '../auth/useAuth.ts'
import type { Semester, User } from '../types.ts'
import CloudDialog from './CloudDialog.tsx'

interface SemesterDialogProps {
  semester?: Semester
  onSave: (semester: SemesterInput) => Promise<User>
  onClose: () => void
}

export default function SemesterDialog({ semester, onSave, onClose }: SemesterDialogProps) {
  const titleId = useId()
  const { updateUser } = useAuth()
  const [form, setForm] = useState(() => ({
    kind: semester?.kind ?? '',
    year: String(semester?.year ?? new Date().getFullYear()),
    startDate: semester?.startDate ?? '',
    endDate: semester?.endDate ?? '',
  }))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [event.target.name]: event.target.value })

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    setSaving(true)
    try {
      updateUser(
        await onSave({ ...form, kind: form.kind as Semester['kind'], year: Number(form.year) }),
      )
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <CloudDialog open onClose={onClose} aria-labelledby={titleId}>
      <form onSubmit={handleSubmit}>
        <DialogTitle id={titleId}>
          {semester ? 'Semester bearbeiten' : 'Neues Semester'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                size="small"
                select
                label="Art"
                name="kind"
                value={form.kind}
                onChange={handleChange}
                required
                fullWidth
              >
                <MenuItem value="winter">Wintersemester</MenuItem>
                <MenuItem value="summer">Sommersemester</MenuItem>
              </TextField>
              <TextField
                size="small"
                label="Jahr"
                name="year"
                value={form.year}
                onChange={handleChange}
                required
                fullWidth
                slotProps={{
                  htmlInput: {
                    inputMode: 'numeric',
                    maxLength: 4,
                    pattern: '[1-9][0-9]{3}',
                    title: 'Vier Ziffern, zum Beispiel 2027',
                  },
                }}
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                size="small"
                label="Startdatum"
                name="startDate"
                type="date"
                value={form.startDate}
                onChange={handleChange}
                required
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                size="small"
                label="Enddatum"
                name="endDate"
                type="date"
                value={form.endDate}
                onChange={handleChange}
                required
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Abbrechen</Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {semester ? 'Speichern' : 'Hinzufügen'}
          </Button>
        </DialogActions>
      </form>
    </CloudDialog>
  )
}
