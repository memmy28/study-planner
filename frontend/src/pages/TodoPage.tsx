import { useEffect, useState, type ChangeEvent, type SubmitEvent } from 'react'
import {
  Alert,
  Button,
  Checkbox,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { CheckSquareIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { createTask, deleteTask, getTasks, updateTask } from '../api/tasks.ts'
import EmptyState from '../components/EmptyState.tsx'
import type { Task } from '../types.ts'

const emptyForm = { title: '', subject: '', dueDate: '' }

const formatDate = (date: string) => new Date(`${date}T00:00`).toLocaleDateString('de-DE')

export default function TodoPage() {
  const [tasks, setTasks] = useState<Task[] | null>(null) // null = still loading
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  useEffect(() => {
    getTasks()
      .then(setTasks)
      .catch((err) => setError(err.message))
  }, [])

  // Run a change on the backend, then reload the list. Returns true if it worked.
  async function save(action: () => Promise<unknown>) {
    try {
      await action()
      setTasks(await getTasks())
      setError('')
      return true
    } catch (err) {
      setError((err as Error).message)
      return false
    }
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    const saved = await save(() => createTask({ ...form, dueDate: form.dueDate || null }))
    if (saved) setForm(emptyForm)
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [event.target.name]: event.target.value })

  return (
    <>
      <Typography variant="h1" sx={{ mb: 3 }}>
        ToDo-Liste
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Stack
        component="form"
        onSubmit={handleSubmit}
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ mb: 3 }}
      >
        <TextField
          label="Neue Aufgabe"
          name="title"
          size="small"
          value={form.title}
          onChange={handleChange}
          required
          sx={{ flex: 2 }}
        />
        <TextField
          label="Fach"
          name="subject"
          size="small"
          value={form.subject}
          onChange={handleChange}
          sx={{ flex: 1 }}
        />
        <TextField
          label="Fällig am"
          name="dueDate"
          type="date"
          size="small"
          value={form.dueDate}
          onChange={handleChange}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <Button type="submit" variant="contained" startIcon={<PlusIcon />}>
          Hinzufügen
        </Button>
      </Stack>

      {tasks?.length === 0 && (
        <EmptyState icon={CheckSquareIcon}>Noch keine Aufgaben. Füge deine erste hinzu!</EmptyState>
      )}

      {tasks && tasks.length > 0 && (
        <Paper>
          <List disablePadding>
            {tasks.map((task, index) => (
              <ListItem
                key={task.id}
                divider={index < tasks.length - 1}
                secondaryAction={
                  <IconButton
                    edge="end"
                    aria-label={`${task.title} löschen`}
                    onClick={() => save(() => deleteTask(task.id))}
                  >
                    <TrashIcon size={20} />
                  </IconButton>
                }
              >
                <ListItemIcon sx={{ minWidth: 44 }}>
                  <Checkbox
                    edge="start"
                    checked={task.done}
                    onChange={() => save(() => updateTask(task.id, { done: !task.done }))}
                    slotProps={{ input: { 'aria-label': `${task.title} erledigt` } }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={task.title}
                  secondary={[task.subject, task.dueDate && `Fällig am ${formatDate(task.dueDate)}`]
                    .filter(Boolean)
                    .join(' · ')}
                  sx={{
                    overflowWrap: 'anywhere',
                    textDecoration: task.done ? 'line-through' : 'none',
                    opacity: task.done ? 0.6 : 1,
                  }}
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}
    </>
  )
}
