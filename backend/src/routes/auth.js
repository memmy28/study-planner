import { Router } from 'express'
import { OAuth2Client } from 'google-auth-library'
import db from '../db.js'
import { endSession, getSessionUser, startSession } from '../session.js'

const router = Router()
const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim() || null
const google = new OAuth2Client()

const toUser = (row) => ({
  id: row.id,
  email: row.email,
  name: row.name,
  firstName: row.first_name,
  picture: row.picture,
})

// GET /api/auth/session: who is logged in? Also tells the login page the Google client ID.
router.get('/session', (req, res) => {
  const user = getSessionUser(req)
  res.json({ user: user ? toUser(user) : null, googleClientId })
})

// POST /api/auth/google: log in with the token from the Google button
router.post('/google', async (req, res) => {
  if (!googleClientId) {
    return res.status(503).json({ error: 'Die Google-Anmeldung ist noch nicht eingerichtet.' })
  }

  let profile
  try {
    // Checks that Google really issued this token, and issued it for our app.
    const ticket = await google.verifyIdToken({
      idToken: req.body?.credential,
      audience: googleClientId,
    })
    profile = ticket.getPayload()
  } catch (err) {
    console.error('Google login failed:', err.message)
    return res.status(401).json({ error: 'Die Anmeldung mit Google hat nicht geklappt.' })
  }

  // Create the user on the first login, refresh their details on later ones.
  const name = profile.name ?? profile.email
  const user = db
    .prepare(
      `INSERT INTO users (google_id, email, name, first_name, picture)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (google_id) DO UPDATE SET
         email = excluded.email,
         name = excluded.name,
         first_name = excluded.first_name,
         picture = excluded.picture
       RETURNING *`,
    )
    .get(profile.sub, profile.email, name, profile.given_name ?? name, profile.picture ?? null)

  startSession(res, user.id)
  res.json({ user: toUser(user) })
})

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  endSession(req, res)
  res.status(204).end()
})

export default router
