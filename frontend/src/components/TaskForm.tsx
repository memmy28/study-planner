import { useState, type SubmitEvent } from 'react'
import { Button, IconButton, Stack, Tooltip } from '@mui/material'
import { PlusIcon } from '@phosphor-icons/react'
import type { NewTask } from '../api/tasks.ts'
import type { ModuleGroup } from '../useModuleGroups.ts'
import FormField from './FormField.tsx'
import ModuleSelect from './ModuleSelect.tsx'
import StarIcon from './StarIcon.tsx'

interface TaskFormState {
  title: string
  moduleId: number | null
  dueDate: string
  important: boolean
}

const emptyForm: TaskFormState = { title: '', moduleId: null, dueDate: '', important: false }

export interface TaskFormProps {
  moduleId?: number
  moduleGroups?: ModuleGroup[]
  onSubmit: (task: NewTask) => Promise<boolean>
}

export default function TaskForm({ moduleId, moduleGroups, onSubmit }: TaskFormProps) {
  const [form, setForm] = useState(emptyForm)

  const update = (changes: Partial<TaskFormState>) => setForm({ ...form, ...changes })

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    const saved = await onSubmit({
      ...form,
      dueDate: form.dueDate || null,
      moduleId: moduleId ?? form.moduleId,
    })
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
        label="Neues ToDo"
        value={form.title}
        onChange={(title) => update({ title })}
        required
        sx={{ flex: { sm: '2 1 220px' } }}
      />
      {moduleGroups && (
        <ModuleSelect
          groups={moduleGroups}
          value={form.moduleId}
          onChange={(selectedId) => update({ moduleId: selectedId })}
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
      <Tooltip title="Als wichtig markieren">
        <IconButton
          aria-pressed={form.important}
          color={form.important ? 'primary' : 'default'}
          onClick={() => update({ important: !form.important })}
          sx={{ alignSelf: 'center' }}
        >
          <StarIcon size={20} outlined={!form.important} />
        </IconButton>
      </Tooltip>
      <Button type="submit" variant="contained" startIcon={<PlusIcon />}>
        Hinzufügen
      </Button>
    </Stack>
  )
}
