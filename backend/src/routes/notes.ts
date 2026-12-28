import express, { Router } from 'express'
import { createNoteFile, deleteNote, deleteUnusedTaskFiles, findNote, saveNote } from '../notes.ts'
import { getName } from '../validation.ts'

const router = Router()

const isDocument = (value: unknown): value is object =>
  typeof value === 'object' && value !== null && 'type' in value && value.type === 'doc'

router.get('/:id', (req, res) => {
  const note = findNote(req.user.id, Number(req.params.id))
  if (!note) return res.status(404).json({ error: 'Notiz nicht gefunden.' })
  res.json(note)
})

router.patch('/:id', (req, res) => {
  const note = findNote(req.user.id, Number(req.params.id))
  if (!note) return res.status(404).json({ error: 'Notiz nicht gefunden.' })

  const { title = note.title, content = note.content } = req.body ?? {}
  if (typeof title !== 'string') return res.status(400).json({ error: 'Der Titel muss Text sein.' })
  if (content !== null && !isDocument(content)) {
    return res.status(400).json({ error: 'Der Inhalt der Notiz ist ungültig.' })
  }
  saveNote(note.id, title.trim(), content)
  res.status(204).end()
})

router.delete('/:id', (req, res) => {
  if (!deleteNote(req.user.id, Number(req.params.id))) {
    return res.status(404).json({ error: 'Notiz nicht gefunden.' })
  }
  res.status(204).end()
})

router.post('/:id/files', express.raw({ type: () => true, limit: '50mb' }), (req, res) => {
  const note = findNote(req.user.id, Number(req.params.id))
  if (!note) return res.status(404).json({ error: 'Notiz nicht gefunden.' })
  const name = getName(req.query.name)
  if (!name) return res.status(400).json({ error: 'Der Dateiname fehlt.' })
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    return res.status(400).json({ error: `„${name}“ ist leer.` })
  }
  res.status(201).json(createNoteFile(note.id, name, req.body))
})

router.delete('/:id/unused-files', (req, res) => {
  deleteUnusedTaskFiles(req.user.id, Number(req.params.id))
  res.status(204).end()
})

export default router
