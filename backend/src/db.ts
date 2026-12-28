import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'

const dbPath =
  process.env.DB_PATH ?? path.join(import.meta.dirname, '..', 'data', 'study-planner.db')

fs.mkdirSync(path.dirname(dbPath), { recursive: true })

const db = new Database(dbPath)

const CREATE_GRADING_PART = `
  CREATE TABLE IF NOT EXISTS grading_part (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    grade_id     INTEGER NOT NULL REFERENCES grade(id) ON DELETE CASCADE,
    kind         TEXT    NOT NULL,
    deadline     INTEGER NOT NULL DEFAULT 0,
    date         TEXT,
    start_time   TEXT,
    end_time     TEXT,
    room         TEXT    NOT NULL DEFAULT '',
    partly_grade REAL,
    done         INTEGER NOT NULL DEFAULT 0
  );
`

// A note belongs either to a section or, as its details, to a task.
const NOTE_COLUMNS = `
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    section_id INTEGER REFERENCES note_section(id) ON DELETE CASCADE,
    task_id    INTEGER UNIQUE REFERENCES tasks(id) ON DELETE CASCADE,
    title      TEXT    NOT NULL DEFAULT '',
    content    TEXT,
    CHECK ((section_id IS NULL) <> (task_id IS NULL))
`

db.exec(`
  CREATE TABLE IF NOT EXISTS study_courses (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS semester (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    study_course_id INTEGER NOT NULL REFERENCES study_courses(id) ON DELETE CASCADE,
    kind            TEXT    NOT NULL CHECK (kind IN ('winter', 'summer')),
    year            INTEGER NOT NULL,
    start_date      TEXT    NOT NULL,
    end_date        TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    google_id  TEXT    NOT NULL UNIQUE,
    email      TEXT    NOT NULL,
    name       TEXT    NOT NULL,
    first_name TEXT    NOT NULL,
    display_name TEXT,
    picture    TEXT,
    study_course_id INTEGER REFERENCES study_courses(id),
    created_at TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS user_study_courses (
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    study_course_id INTEGER NOT NULL REFERENCES study_courses(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, study_course_id)
  );

  CREATE TABLE IF NOT EXISTS professor (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id            INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name               TEXT    NOT NULL,
    mail               TEXT    NOT NULL DEFAULT '',
    consultation_hours TEXT    NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS module (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name         TEXT    NOT NULL,
    color        TEXT    NOT NULL,
    status       TEXT    NOT NULL CHECK (status IN ('upcoming', 'ongoing', 'passed', 'aborted')),
    professor_id INTEGER REFERENCES professor(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS module_semester (
    module_id   INTEGER NOT NULL REFERENCES module(id) ON DELETE CASCADE,
    semester_id INTEGER NOT NULL REFERENCES semester(id) ON DELETE CASCADE,
    PRIMARY KEY (module_id, semester_id)
  );

  CREATE TABLE IF NOT EXISTS lecture (
    id                     INTEGER PRIMARY KEY AUTOINCREMENT,
    module_id              INTEGER NOT NULL REFERENCES module(id) ON DELETE CASCADE,
    day                    TEXT    NOT NULL CHECK (day IN ('mo', 'di', 'mi', 'do', 'fr', 'sa', 'so')),
    start_time             TEXT    NOT NULL,
    end_time               TEXT    NOT NULL,
    room                   TEXT    NOT NULL DEFAULT '',
    interval               TEXT    NOT NULL DEFAULT 'weekly',
    additional_information TEXT    NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS grade (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    module_id   INTEGER NOT NULL REFERENCES module(id) ON DELETE CASCADE,
    status      TEXT    NOT NULL
      CHECK (status IN ('not_finished', 'finished_but_not_graded', 'failed', 'passed')),
    final_grade REAL
  );

  ${CREATE_GRADING_PART}

  CREATE TABLE IF NOT EXISTS note_section (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    module_id INTEGER NOT NULL REFERENCES module(id) ON DELETE CASCADE,
    name      TEXT    NOT NULL,
    position  INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS note (${NOTE_COLUMNS});

  CREATE TABLE IF NOT EXISTS note_file (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    note_id INTEGER NOT NULL REFERENCES note(id) ON DELETE CASCADE,
    name    TEXT    NOT NULL,
    size    INTEGER NOT NULL,
    data    BLOB    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT    PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    study_course_id INTEGER REFERENCES study_courses(id) ON DELETE CASCADE,
    module_id  INTEGER REFERENCES module(id) ON DELETE CASCADE,
    title      TEXT    NOT NULL,
    subject    TEXT    NOT NULL DEFAULT '',
    due_date   TEXT,
    important  INTEGER NOT NULL DEFAULT 0,
    done       INTEGER NOT NULL DEFAULT 0,
    created_at TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS link (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    study_course_id INTEGER NOT NULL REFERENCES study_courses(id) ON DELETE CASCADE,
    title           TEXT    NOT NULL,
    url             TEXT    NOT NULL
  )
`)

const hasColumn = (table: string, column: string) =>
  (db.pragma(`table_info(${table})`) as { name: string }[]).some(({ name }) => name === column)

// Upgrades databases created by older versions of the app.
if (!hasColumn('users', 'display_name')) {
  db.exec('ALTER TABLE users ADD COLUMN display_name TEXT')
}
if (!hasColumn('users', 'study_course_id')) {
  db.exec('ALTER TABLE users ADD COLUMN study_course_id INTEGER REFERENCES study_courses(id)')
}
if (!hasColumn('tasks', 'study_course_id')) {
  db.exec(`
    ALTER TABLE tasks
      ADD COLUMN study_course_id INTEGER REFERENCES study_courses(id) ON DELETE CASCADE;
    INSERT OR IGNORE INTO user_study_courses (user_id, study_course_id)
      SELECT id, study_course_id FROM users WHERE study_course_id IS NOT NULL;
    UPDATE tasks SET study_course_id =
      (SELECT study_course_id FROM users WHERE users.id = tasks.user_id);
  `)
}

if (!hasColumn('tasks', 'module_id')) {
  db.exec('ALTER TABLE tasks ADD COLUMN module_id INTEGER REFERENCES module(id) ON DELETE CASCADE')
}
if (!hasColumn('tasks', 'important')) {
  db.exec('ALTER TABLE tasks ADD COLUMN important INTEGER NOT NULL DEFAULT 0')
}

if (!hasColumn('note_section', 'position')) {
  db.exec('ALTER TABLE note_section ADD COLUMN position INTEGER NOT NULL DEFAULT 0')
}

const gradingPartColumns = db.pragma('table_info(grading_part)') as {
  name: string
  notnull: number
}[]
if (gradingPartColumns.some(({ name, notnull }) => name === 'date' && notnull === 1)) {
  db.transaction(() => {
    db.exec(`
      ALTER TABLE grading_part RENAME TO old_grading_part;
      ${CREATE_GRADING_PART}
      INSERT INTO grading_part (id, grade_id, kind, deadline, date, start_time, end_time, room, partly_grade)
        SELECT id, grade_id, kind, deadline, date, start_time, end_time, room, partly_grade
        FROM old_grading_part;
      DROP TABLE old_grading_part;
    `)
  })()
}

if (!hasColumn('grading_part', 'done')) {
  db.exec('ALTER TABLE grading_part ADD COLUMN done INTEGER NOT NULL DEFAULT 0')
}

if (hasColumn('grade', 'lecture_id')) {
  // Without this, dropping the old table would also delete all grading parts.
  db.pragma('foreign_keys = OFF')
  db.transaction(() => {
    db.exec(`
      CREATE TABLE new_grade (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        module_id   INTEGER NOT NULL REFERENCES module(id) ON DELETE CASCADE,
        status      TEXT    NOT NULL
          CHECK (status IN ('not_finished', 'finished_but_not_graded', 'failed', 'passed')),
        final_grade REAL
      );
      INSERT INTO new_grade
        SELECT grade.id, COALESCE(grade.module_id, lecture.module_id), status, final_grade
        FROM grade LEFT JOIN lecture ON lecture.id = grade.lecture_id;
      DROP TABLE grade;
      ALTER TABLE new_grade RENAME TO grade;
    `)
  })()
  db.pragma('foreign_keys = ON')
}

if (!hasColumn('note', 'task_id')) {
  // Without this, dropping the old table would also delete all note files.
  db.pragma('foreign_keys = OFF')
  db.transaction(() => {
    db.exec(`
      CREATE TABLE new_note (${NOTE_COLUMNS});
      INSERT INTO new_note (id, section_id, title, content)
        SELECT id, section_id, title, content FROM note;
      DROP TABLE note;
      ALTER TABLE new_note RENAME TO note;
      INSERT INTO note (task_id) SELECT id FROM tasks;
    `)
  })()
  db.pragma('foreign_keys = ON')
}

export default db
