import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'

// The whole database lives in this one file. It is created on first start.
const dbPath =
  process.env.DB_PATH ?? path.join(import.meta.dirname, '..', 'data', 'study-planner.db')

fs.mkdirSync(path.dirname(dbPath), { recursive: true })

const db = new Database(dbPath)

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT    NOT NULL,
    subject    TEXT    NOT NULL DEFAULT '',
    due_date   TEXT,
    done       INTEGER NOT NULL DEFAULT 0,
    created_at TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

export default db
