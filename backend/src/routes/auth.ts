import { Router } from 'express'
import { OAuth2Client, type TokenPayload } from 'google-auth-library'
import db from '../db.ts'
import { endSession, getSessionUser, startSession } from '../session.ts'
import type { User, UserRow } from '../types.ts'

const router = Router()
const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim() || null
const google = new OAuth2Client()

const toUser = (row: UserRow): User => ({
  id: row.id,
  email: row.email,
  name: row.name,
  firstName: row.first_name,
  picture: row.picture,
})

router.get('/session', (req, res) => {
  const user = getSessionUser(req)
  res.json({ user: user ? toUser(user) : null, googleClientId })
})

router.post('/google', async (req, res) => {
  if (!googleClientId) {
    return res.status(503).json({ error: 'Die Google-Anmeldung ist noch nicht eingerichtet.' })
  }

  let profile: TokenPayload | undefined
  try {
    const ticket = await google.verifyIdToken({
      idToken: req.body?.credential,
      audience: googleClientId,
    })
    profile = ticket.getPayload()
    if (!profile?.email) throw new Error('Google sent no email address')
  } catch (err) {
    console.error('Google login failed:', (err as Error).message)
    return res.status(401).json({ error: 'Die Anmeldung mit Google hat nicht geklappt.' })
  }

  const name = profile.name ?? profile.email
  const user = db
    .prepare<[string, string, string, string, string | null], UserRow>(
      `INSERT INTO users (google_id, email, name, first_name, picture)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (google_id) DO UPDATE SET
         email = excluded.email,
         name = excluded.name,
         first_name = excluded.first_name,
         picture = excluded.picture
       RETURNING *`,
    )
    .get(profile.sub, profile.email, name, profile.given_name ?? name, profile.picture ?? null)!

  startSession(res, user.id)
  res.json({ user: toUser(user) })
})

router.post('/logout', (req, res) => {
  endSession(req, res)
  res.status(204).end()
})

export default router
