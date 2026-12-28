import crypto from 'node:crypto'
import type { CookieOptions, NextFunction, Request, Response } from 'express'
import db from './db.ts'
import type { UserRow } from './types.ts'

const COOKIE = 'session'
const MAX_AGE = 30 * 24 * 60 * 60 * 1000 // 30 days

const cookieOptions: CookieOptions = {
  httpOnly: true, // JavaScript in the browser cannot read the cookie
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production', // HTTPS only once the app is online
}

const hash = (token: string) => crypto.createHash('sha256').update(token).digest('hex')

export function startSession(res: Response, userId: number) {
  const token = crypto.randomBytes(32).toString('hex')
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now())
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
    hash(token),
    userId,
    Date.now() + MAX_AGE,
  )
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: MAX_AGE })
}

export function endSession(req: Request, res: Response) {
  const token = req.cookies[COOKIE]
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hash(token))
  res.clearCookie(COOKIE, cookieOptions)
}

// Returns the logged-in user, or undefined.
export function getSessionUser(req: Request): UserRow | undefined {
  const token = req.cookies[COOKIE]
  if (!token) return undefined
  return db
    .prepare<[string, number], UserRow>(
      `SELECT users.* FROM sessions
       JOIN users ON users.id = sessions.user_id
       WHERE token_hash = ? AND expires_at > ?`,
    )
    .get(hash(token), Date.now())
}

// Put this in front of routes that need a login. They can then use req.user.
export function requireUser(req: Request, res: Response, next: NextFunction) {
  const user = getSessionUser(req)
  if (!user) return res.status(401).json({ error: 'Bitte melde dich an.' })
  req.user = user
  next()
}
