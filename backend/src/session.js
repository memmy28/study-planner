import crypto from 'node:crypto'
import db from './db.js'

const COOKIE = 'session'
const MAX_AGE = 30 * 24 * 60 * 60 * 1000 // 30 days

const cookieOptions = {
  httpOnly: true, // JavaScript in the browser cannot read the cookie
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production', // HTTPS only once the app is online
}

const hash = (token) => crypto.createHash('sha256').update(token).digest('hex')

export function startSession(res, userId) {
  const token = crypto.randomBytes(32).toString('hex')
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now())
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
    hash(token),
    userId,
    Date.now() + MAX_AGE,
  )
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: MAX_AGE })
}

export function endSession(req, res) {
  const token = req.cookies[COOKIE]
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hash(token))
  res.clearCookie(COOKIE, cookieOptions)
}

// Returns the logged-in user, or undefined.
export function getSessionUser(req) {
  const token = req.cookies[COOKIE]
  if (!token) return undefined
  return db
    .prepare(
      `SELECT users.* FROM sessions
       JOIN users ON users.id = sessions.user_id
       WHERE token_hash = ? AND expires_at > ?`,
    )
    .get(hash(token), Date.now())
}

// Put this in front of routes that need a login. They can then use req.user.
export function requireUser(req, res, next) {
  req.user = getSessionUser(req)
  if (!req.user) return res.status(401).json({ error: 'Bitte melde dich an.' })
  next()
}
