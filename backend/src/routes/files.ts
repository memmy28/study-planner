import { Router } from 'express'
import { getFileHeaders } from '../fileTypes.ts'
import { deleteNoteFile, findNoteFile } from '../notes.ts'

const router = Router()

router.get('/:id', (req, res) => {
  const file = findNoteFile(req.user.id, Number(req.params.id))
  if (!file) return res.status(404).json({ error: 'Datei nicht gefunden.' })
  res
    .set(getFileHeaders(file.name))
    .set({ 'Cache-Control': 'private, no-cache', ETag: `"file-${file.id}"` })
    .send(file.data)
})

router.delete('/:id', (req, res) => {
  if (!deleteNoteFile(req.user.id, Number(req.params.id))) {
    return res.status(404).json({ error: 'Datei nicht gefunden.' })
  }
  res.status(204).end()
})

export default router
