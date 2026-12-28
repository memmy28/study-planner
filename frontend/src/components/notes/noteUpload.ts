import { createContext, useContext } from 'react'
import type { NoteFile } from '../../types.ts'

type UploadFiles = (files: File[]) => Promise<NoteFile[]>

export const NoteUploadContext = createContext<UploadFiles>(async () => [])

export const useNoteUpload = () => useContext(NoteUploadContext)
