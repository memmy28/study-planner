import { Router } from 'express'
import db from '../db.ts'
import { getName } from '../validation.ts'

interface Link {
  id: number
  title: string
  url: string
}

const router = Router()

// Only web addresses are allowed, because a "javascript:" link would run code in the app.
function toWebAddress(value: unknown) {
  const input = getName(value)
  const address = /^[a-z][a-z\d+.-]*:(?!\d)/i.test(input) ? input : `https://${input}`
  if (!URL.canParse(address)) return null
  const { protocol, href } = new URL(address)
  return protocol === 'http:' || protocol === 'https:' ? href : null
}

router.get('/', (req, res) => {
  const links = db
    .prepare<[number, number | null], Link>(
      'SELECT id, title, url FROM link WHERE user_id = ? AND study_course_id = ? ORDER BY id',
    )
    .all(req.user.id, req.user.study_course_id)
  res.json(links)
})

router.post('/', (req, res) => {
  const title = getName(req.body?.title)
  if (!title) return res.status(400).json({ error: 'Bitte gib einen Titel ein.' })
  const url = toWebAddress(req.body?.url)
  if (!url) return res.status(400).json({ error: 'Bitte gib eine gültige URL ein.' })
  if (req.user.study_course_id === null) {
    return res.status(409).json({ error: 'Füge zuerst deinen Studiengang hinzu.' })
  }

  const { lastInsertRowid } = db
    .prepare('INSERT INTO link (user_id, study_course_id, title, url) VALUES (?, ?, ?, ?)')
    .run(req.user.id, req.user.study_course_id, title, url)
  res.status(201).json({ id: Number(lastInsertRowid), title, url })
})

router.delete('/:id', (req, res) => {
  const { changes } = db
    .prepare('DELETE FROM link WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user.id)
  if (changes === 0) return res.status(404).json({ error: 'Link nicht gefunden.' })
  res.status(204).end()
})

export default router
