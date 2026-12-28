import { request, upload } from './client.ts'
import type { Note, NoteFile, NoteSection, NoteSummary } from '../types.ts'

export type NoteChanges = Partial<Pick<Note, 'title' | 'content'>>

export const getNoteSections = (moduleId: number) =>
  request<NoteSection[]>(`/modules/${moduleId}/note-sections`)
export const createNoteSection = (moduleId: number, name: string) =>
  request<NoteSection>(`/modules/${moduleId}/note-sections`, 'POST', { name })
export const orderNoteSections = (moduleId: number, ids: number[]) =>
  request<null>(`/modules/${moduleId}/note-sections/order`, 'PUT', { ids })
export const renameNoteSection = (id: number, name: string) =>
  request<null>(`/note-sections/${id}`, 'PATCH', { name })
export const deleteNoteSection = (id: number) => request<null>(`/note-sections/${id}`, 'DELETE')

export const createNote = (sectionId: number) =>
  request<NoteSummary>(`/note-sections/${sectionId}/notes`, 'POST')
export const getNote = (id: number) => request<Note>(`/notes/${id}`)
export const updateNote = (id: number, changes: NoteChanges) =>
  request<null>(`/notes/${id}`, 'PATCH', changes)
export const deleteNote = (id: number) => request<null>(`/notes/${id}`, 'DELETE')

export const uploadNoteFile = (noteId: number, file: File) =>
  upload<NoteFile>(`/notes/${noteId}/files?name=${encodeURIComponent(file.name)}`, file)
export const deleteNoteFile = (id: number) => request<null>(`/files/${id}`, 'DELETE')
export const deleteUnusedNoteFiles = (noteId: number) =>
  request<null>(`/notes/${noteId}/unused-files`, 'DELETE')
export const getFileUrl = (id: number) => `/api/files/${id}`
