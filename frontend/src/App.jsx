import { useEffect, useState } from 'react'
import {
  Alert,
  Button,
  Checkbox,
  Container,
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
import { BookOpenIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { createTask, deleteTask, getTasks, updateTask } from './api/tasks.js'

const emptyForm = { title: '', subject: '', dueDate: '' }

export default function App() {
  const [tasks, setTasks] = useState(null) // null = still loading
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  useEffect(() => {
    getTasks()
      .then(setTasks)
      .catch((err) => setError(err.message))
  }, [])

  // Run a change on the backend, then reload the list. Returns true if it worked.
  async function save(action) {
    try {
      await action()
      setTasks(await getTasks())
      setError('')
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const saved = await save(() => createTask({ ...form, dueDate: form.dueDate || null }))
    if (saved) setForm(emptyForm)
  }

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 4 }}>
        <BookOpenIcon size={36} weight="duotone" />
        <Typography variant="h4" component="h1">
          Study Planner
        </Typography>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper component="form" onSubmit={handleSubmit} sx={{ p: 2, mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            label="What do you need to study?"
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            sx={{ flex: 2 }}
          />
          <TextField
            label="Subject"
            name="subject"
            value={form.subject}
            onChange={handleChange}
            sx={{ flex: 1 }}
          />
          <TextField
            label="Due date"
            name="dueDate"
            type="date"
            value={form.dueDate}
            onChange={handleChange}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <Button type="submit" variant="contained" startIcon={<PlusIcon />}>
            Add
          </Button>
        </Stack>
      </Paper>

      {tasks?.length === 0 && (
        <Typography sx={{ color: 'text.secondary' }}>No tasks yet. Add your first one!</Typography>
      )}

      {tasks?.length > 0 && (
        <Paper>
          <List>
            {tasks.map((task) => (
              <ListItem
                key={task.id}
                secondaryAction={
                  <IconButton
                    edge="end"
                    aria-label={`Delete ${task.title}`}
                    onClick={() => save(() => deleteTask(task.id))}
                  >
                    <TrashIcon />
                  </IconButton>
                }
              >
                <ListItemIcon>
                  <Checkbox
                    checked={task.done}
                    onChange={() => save(() => updateTask(task.id, { done: !task.done }))}
                    slotProps={{ input: { 'aria-label': `Mark ${task.title} as done` } }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={task.title}
                  secondary={[task.subject, task.dueDate && `Due ${task.dueDate}`]
                    .filter(Boolean)
                    .join(' · ')}
                  sx={{ textDecoration: task.done ? 'line-through' : 'none' }}
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}
    </Container>
  )
}
