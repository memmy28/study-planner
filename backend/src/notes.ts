import db from './db.ts'
import { getFileKind } from './fileTypes.ts'
import type { NoteFileRow, NoteRow, NoteSectionRow } from './types.ts'

interface ContentNode {
  type: string
  attrs?: { fileId?: number; images?: { fileId: number }[] }
  content?: ContentNode[]
}

const OWN_SECTION_IDS = `
  SELECT note_section.id FROM note_section
  JOIN module ON module.id = module_id
  WHERE user_id = ?`
const OWN_NOTE_IDS = `
  SELECT note.id FROM note
  LEFT JOIN note_section ON note_section.id = note.section_id
  LEFT JOIN module ON module.id = note_section.module_id
  LEFT JOIN tasks ON tasks.id = note.task_id
  WHERE COALESCE(module.user_id, tasks.user_id) = ?`

const toNoteFile = ({ id, name, size }: Omit<NoteFileRow, 'data'>) => ({
  id,
  name,
  size,
  kind: getFileKind(name),
})

const findNoteFiles = (noteId: number) =>
  db
    .prepare<[number], Omit<NoteFileRow, 'data'>>(
      'SELECT id, note_id, name, size FROM note_file WHERE note_id = ? ORDER BY id',
    )
    .all(noteId)
    .map(toNoteFile)

const findNoteSummaries = (sectionId: number) =>
  db
    .prepare<[number], Pick<NoteRow, 'id' | 'title'>>(
      'SELECT id, title FROM note WHERE section_id = ? ORDER BY id',
    )
    .all(sectionId)
    .map((note) => ({ ...note, files: findNoteFiles(note.id) }))

export const findNoteSections = (moduleId: number) =>
  db
    .prepare<[number], NoteSectionRow>(
      'SELECT * FROM note_section WHERE module_id = ? ORDER BY position, id',
    )
    .all(moduleId)
    .map(({ id, name }) => ({ id, name, notes: findNoteSummaries(id) }))

export function createNoteSection(moduleId: number, name: string) {
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO note_section (module_id, name, position)
       SELECT @moduleId, @name, COALESCE(MAX(position), 0) + 1
       FROM note_section WHERE module_id = @moduleId`,
    )
    .run({ moduleId, name })
  return { id: Number(lastInsertRowid), name, notes: [] }
}

export const orderNoteSections = db.transaction((moduleId: number, sectionIds: number[]) => {
  const update = db.prepare('UPDATE note_section SET position = ? WHERE id = ? AND module_id = ?')
  sectionIds.forEach((id, index) => update.run(index, id, moduleId))
})

export const renameNoteSection = (userId: number, sectionId: number, name: string) =>
  db
    .prepare(`UPDATE note_section SET name = ? WHERE id = ? AND id IN (${OWN_SECTION_IDS})`)
    .run(name, sectionId, userId).changes > 0

export const deleteNoteSection = (userId: number, sectionId: number) =>
  db
    .prepare(`DELETE FROM note_section WHERE id = ? AND id IN (${OWN_SECTION_IDS})`)
    .run(sectionId, userId).changes > 0

export function createNote(userId: number, sectionId: number) {
  const { changes, lastInsertRowid } = db
    .prepare(
      `INSERT INTO note (section_id)
       SELECT id FROM note_section WHERE id = ? AND id IN (${OWN_SECTION_IDS})`,
    )
    .run(sectionId, userId)
  return changes > 0 ? { id: Number(lastInsertRowid), title: '', files: [] } : null
}

export function findNote(userId: number, noteId: number) {
  const row = db
    .prepare<[number, number], NoteRow>(`SELECT * FROM note WHERE id = ? AND id IN (${OWN_NOTE_IDS})`)
    .get(noteId, userId)
  if (!row) return null
  return {
    id: row.id,
    title: row.title,
    content: row.content === null ? null : (JSON.parse(row.content) as object),
  }
}

export const saveNote = (noteId: number, title: string, content: object | null) =>
  db
    .prepare('UPDATE note SET title = ?, content = ? WHERE id = ?')
    .run(title, content && JSON.stringify(content), noteId)

export const deleteNote = (userId: number, noteId: number) =>
  db
    .prepare(`DELETE FROM note WHERE id = ? AND task_id IS NULL AND id IN (${OWN_NOTE_IDS})`)
    .run(noteId, userId).changes > 0

export function createNoteFile(noteId: number, name: string, data: Buffer) {
  const { lastInsertRowid } = db
    .prepare('INSERT INTO note_file (note_id, name, size, data) VALUES (?, ?, ?, ?)')
    .run(noteId, name, data.length, data)
  return toNoteFile({ id: Number(lastInsertRowid), note_id: noteId, name, size: data.length })
}

export const findNoteFile = (userId: number, fileId: number) =>
  db
    .prepare<[number, number], NoteFileRow>(
      `SELECT * FROM note_file WHERE id = ? AND note_id IN (${OWN_NOTE_IDS})`,
    )
    .get(fileId, userId)

// Only for task details: files of other notes stay listed as documents until they are deleted there.
export const deleteUnusedTaskFiles = (userId: number, noteId: number) =>
  db
    .prepare(
      `DELETE FROM note_file
       WHERE note_id IN (SELECT id FROM note WHERE id = @noteId AND task_id IS NOT NULL)
         AND id NOT IN (
           SELECT json_tree.value FROM note, json_tree(note.content)
           WHERE json_tree.key = 'fileId' AND json_tree.type = 'integer'
         )
         AND note_id IN (${OWN_NOTE_IDS.replace('?', '@userId')})`,
    )
    .run({ userId, noteId })

function removeFromContent(node: ContentNode, fileId: number): ContentNode[] {
  if (node.type === 'fileLink' && node.attrs?.fileId === fileId) return []
  if (node.type === 'filePreview' && node.attrs?.fileId === fileId) return [{ type: 'paragraph' }]
  if (node.type === 'imageRow') {
    const images = (node.attrs?.images ?? []).filter((image) => image.fileId !== fileId)
    return [images.length > 0 ? { ...node, attrs: { images } } : { type: 'paragraph' }]
  }
  if (!node.content) return [node]
  return [{ ...node, content: node.content.flatMap((child) => removeFromContent(child, fileId)) }]
}

export const deleteNoteFile = db.transaction((userId: number, fileId: number) => {
  const { changes } = db
    .prepare(`DELETE FROM note_file WHERE id = ? AND note_id IN (${OWN_NOTE_IDS})`)
    .run(fileId, userId)
  if (changes === 0) return false

  const notes = db
    .prepare<[number, string], { id: number; content: string }>(
      `SELECT id, content FROM note WHERE id IN (${OWN_NOTE_IDS}) AND content LIKE ?`,
    )
    .all(userId, `%"fileId":${fileId}%`)
  for (const { id, content } of notes) {
    const [cleaned] = removeFromContent(JSON.parse(content), fileId)
    db.prepare('UPDATE note SET content = ? WHERE id = ?').run(JSON.stringify(cleaned), id)
  }
  return true
})
