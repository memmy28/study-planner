import { useState, type SubmitEvent } from 'react'
import { Button, Checkbox, FormControlLabel, Stack } from '@mui/material'
import { PlusIcon } from '@phosphor-icons/react'
import type { NewTask } from '../api/tasks.ts'
import FormField from './FormField.tsx'

const emptyForm = { title: '', subject: '', dueDate: '', important: false }

interface TaskFormProps {
  moduleId: number | null
  autoFocus?: boolean
  onSubmit: (task: NewTask) => Promise<boolean>
  onCancel?: () => void
}

export default function TaskForm({ moduleId, autoFocus, onSubmit, onCancel }: TaskFormProps) {
  const [form, setForm] = useState(emptyForm)

  const update = (changes: Partial<typeof form>) => setForm({ ...form, ...changes })

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    const saved = await onSubmit({ ...form, dueDate: form.dueDate || null, moduleId })
    if (saved) setForm(emptyForm)
  }

  return (
    <Stack
      component="form"
      onSubmit={handleSubmit}
      direction={{ xs: 'column', sm: 'row' }}
      useFlexGap
      spacing={1.5}
      sx={{ flexWrap: { sm: 'wrap' } }}
    >
      <FormField
        label="Neue Aufgabe"
        value={form.title}
        onChange={(title) => update({ title })}
        required
        autoFocus={autoFocus}
        sx={{ flex: { sm: '2 1 220px' } }}
      />
      {moduleId === null && (
        <FormField
          label="Fach"
          value={form.subject}
          onChange={(subject) => update({ subject })}
          sx={{ flex: { sm: '1 1 140px' } }}
        />
      )}
      <FormField
        label="Fällig am"
        type="date"
        value={form.dueDate}
        onChange={(dueDate) => update({ dueDate })}
        sx={{ width: { sm: 170 } }}
      />
      <FormControlLabel
        label="Wichtig"
        control={
          <Checkbox
            size="small"
            checked={form.important}
            onChange={(event) => update({ important: event.target.checked })}
          />
        }
        sx={{ mr: 0 }}
      />
      <Button type="submit" variant="contained" startIcon={<PlusIcon />}>
        Hinzufügen
      </Button>
      {onCancel && <Button onClick={onCancel}>Fertig</Button>}
    </Stack>
  )
}
