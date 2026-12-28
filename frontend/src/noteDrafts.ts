import { deleteUnusedNoteFiles, getNote, updateNote, type NoteChanges } from './api/notes.ts'

// Drafts stay in memory until the backend has confirmed them, so nothing is lost when saving fails.
const drafts = new Map<number, NoteChanges>()
let pendingSaves: Promise<unknown> = Promise.resolve()

export const waitForSaves = () => pendingSaves

export const hasDraft = (noteId: number) => drafts.has(noteId)

export const hasDrafts = () => drafts.size > 0

export const keepDraft = (noteId: number, changes: NoteChanges) =>
  drafts.set(noteId, { ...drafts.get(noteId), ...changes })

export const discardDraft = (noteId: number) => drafts.delete(noteId)

export function saveDraft(noteId: number) {
  const save = pendingSaves.then(async () => {
    const draft = drafts.get(noteId)
    if (!draft) return
    await updateNote(noteId, draft)
    if (drafts.get(noteId) === draft) drafts.delete(noteId)
  })
  pendingSaves = save.catch(() => undefined)
  return save
}

// An unsaved draft can refer to files that the saved note does not know about yet.
export function removeUnusedFiles(noteId: number) {
  pendingSaves = pendingSaves
    .then(() => (drafts.has(noteId) ? null : deleteUnusedNoteFiles(noteId)))
    .catch(() => undefined)
}

export async function loadNote(noteId: number) {
  await waitForSaves()
  const note = await getNote(noteId)
  return { ...note, ...drafts.get(noteId) }
}

window.addEventListener('beforeunload', (event) => {
  if (hasDrafts()) event.preventDefault()
})
