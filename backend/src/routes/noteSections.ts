import { Router } from 'express'
import { createNote, deleteNoteSection, renameNoteSection } from '../notes.ts'
import { getName } from '../validation.ts'

const router = Router()

router.patch('/:id', (req, res) => {
  const name = getName(req.body?.name)
  if (!name) return res.status(400).json({ error: 'Bitte gib einen Namen ein.' })
  if (!renameNoteSection(req.user.id, Number(req.params.id), name)) {
    return res.status(404).json({ error: 'Notizbereich nicht gefunden.' })
  }
  res.status(204).end()
})

router.delete('/:id', (req, res) => {
  if (!deleteNoteSection(req.user.id, Number(req.params.id))) {
    return res.status(404).json({ error: 'Notizbereich nicht gefunden.' })
  }
  res.status(204).end()
})

router.post('/:id/notes', (req, res) => {
  const note = createNote(req.user.id, Number(req.params.id))
  if (!note) return res.status(404).json({ error: 'Notizbereich nicht gefunden.' })
  res.status(201).json(note)
})

export default router
