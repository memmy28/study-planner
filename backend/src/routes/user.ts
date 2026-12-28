import { Router } from 'express'
import db from '../db.ts'
import { getUser } from '../users.ts'

const router = Router()
const MAX_NAME_LENGTH = 50

router.patch('/', (req, res) => {
  const displayName: unknown = req.body?.displayName
  if (typeof displayName !== 'string' || displayName.trim().length > MAX_NAME_LENGTH) {
    return res
      .status(400)
      .json({ error: `Der Anzeigename darf höchstens ${MAX_NAME_LENGTH} Zeichen haben.` })
  }

  db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(
    displayName.trim() || null,
    req.user.id,
  )
  res.json(getUser(req.user.id))
})

export default router
