import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'

// The whole database lives in this one file. It is created on first start.
const dbPath =
  process.env.DB_PATH ?? path.join(import.meta.dirname, '..', 'data', 'study-planner.db')

fs.mkdirSync(path.dirname(dbPath), { recursive: true })

const db = new Database(dbPath)

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    google_id  TEXT    NOT NULL UNIQUE,
    email      TEXT    NOT NULL,
    name       TEXT    NOT NULL,
    first_name TEXT    NOT NULL,
    picture    TEXT,
    created_at TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  -- One row per logged-in browser. Only a hash of the cookie value is stored.
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT    PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title      TEXT    NOT NULL,
    subject    TEXT    NOT NULL DEFAULT '',
    due_date   TEXT,
    done       INTEGER NOT NULL DEFAULT 0,
    created_at TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

export default db
