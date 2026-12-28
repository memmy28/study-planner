import { Router } from 'express'
import db from '../db.js'

const router = Router()

// Turn a database row into the shape the frontend uses.
const toTask = (row) => ({
  id: row.id,
  title: row.title,
  subject: row.subject,
  dueDate: row.due_date,
  done: row.done === 1,
})

const findTask = (id) => db.prepare('SELECT * FROM tasks WHERE id = ?').get(id)

const isValidDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

// Returns an error message, or null if the task is fine to save.
function validate({ title, subject, dueDate, done }) {
  if (typeof title !== 'string' || !title.trim()) return 'Title is required'
  if (typeof subject !== 'string') return 'Subject must be text'
  if (dueDate !== null && !isValidDate(dueDate)) return 'Due date must be a valid YYYY-MM-DD date'
  if (typeof done !== 'boolean') return 'Done must be true or false'
  return null
}

// GET /api/tasks: list all tasks, open ones first, then by due date
router.get('/', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM tasks ORDER BY done, due_date IS NULL, due_date, id')
    .all()
  res.json(rows.map(toTask))
})

// POST /api/tasks: create a task
router.post('/', (req, res) => {
  const { title, subject = '', dueDate = null } = req.body ?? {}
  const error = validate({ title, subject, dueDate, done: false })
  if (error) return res.status(400).json({ error })

  const { lastInsertRowid } = db
    .prepare('INSERT INTO tasks (title, subject, due_date) VALUES (?, ?, ?)')
    .run(title.trim(), subject.trim(), dueDate)
  res.status(201).json(toTask(findTask(lastInsertRowid)))
})

// PATCH /api/tasks/:id: change only the fields that were sent
router.patch('/:id', (req, res) => {
  const row = findTask(req.params.id)
  if (!row) return res.status(404).json({ error: 'Task not found' })

  const task = { ...toTask(row), ...req.body }
  const error = validate(task)
  if (error) return res.status(400).json({ error })

  db.prepare('UPDATE tasks SET title = ?, subject = ?, due_date = ?, done = ? WHERE id = ?').run(
    task.title.trim(),
    task.subject.trim(),
    task.dueDate,
    task.done ? 1 : 0,
    row.id,
  )
  res.json(toTask(findTask(row.id)))
})

// DELETE /api/tasks/:id: remove a task
router.delete('/:id', (req, res) => {
  const { changes } = db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id)
  if (changes === 0) return res.status(404).json({ error: 'Task not found' })
  res.status(204).end()
})

export default router
