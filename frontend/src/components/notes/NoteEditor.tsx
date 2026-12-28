import { useEffect, useRef, useState } from 'react'
import { EditorContent, useEditor, type Editor } from '@tiptap/react'
import Highlight from '@tiptap/extension-highlight'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { Placeholder } from '@tiptap/extensions'
import StarterKit from '@tiptap/starter-kit'
import { Alert, Box, Button, IconButton, InputBase, Typography } from '@mui/material'
import { TrashIcon } from '@phosphor-icons/react'
import { uploadNoteFile, type NoteChanges } from '../../api/notes.ts'
import { hasDraft, keepDraft, loadNote, removeUnusedFiles, saveDraft } from '../../noteDrafts.ts'
import type { Note, NoteFile } from '../../types.ts'
import DrawingInsertButton from './DrawingInsertButton.tsx'
import { Drawing } from './drawingNode.ts'
import EditorToolbar from './EditorToolbar.tsx'
import { editorSx } from './editorStyles.ts'
import FileInsertButtons from './FileInsertButtons.tsx'
import { createFileContent, fileNodes } from './fileNodes.ts'
import { NoteUploadContext } from './noteUpload.ts'

const SAVE_DELAY = 800
const MAX_FILE_SIZE = 50 * 1024 * 1024

const extensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    codeBlock: { enableTabIndentation: true },
  }),
  Highlight.configure({ multicolor: true }),
  TaskList,
  TaskItem.configure({ nested: true }),
  Placeholder.configure({ placeholder: 'Füge Details hinzu …' }),
  ...fileNodes,
  Drawing,
]

const noteSx = { ...editorSx, minWidth: 0 }
const detailsSx = {
  ...noteSx,
  '& .ProseMirror': { ...editorSx['& .ProseMirror'], pt: 1, pb: 0.5 },
}

interface NoteEditorProps {
  noteId: number
  onTitleChange: (title: string) => void
  onFileAdded: (file: NoteFile) => void
  onDelete: () => void
}

interface DetailsEditorProps {
  noteId: number
  onEmptyChange: (empty: boolean) => void
}

export default function NoteEditor({ noteId, ...props }: NoteEditorProps | DetailsEditorProps) {
  const [note, setNote] = useState<Note | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    loadNote(noteId)
      .then(setNote)
      .catch((err: Error) => setError(err.message))
  }, [noteId])

  if (error) return <Alert severity="error">{error}</Alert>
  return note && <LoadedNoteEditor note={note} {...props} />
}

type SaveStatus = 'saved' | 'saving' | 'failed'

function useAutosave(noteId: number) {
  const [status, setStatus] = useState<SaveStatus>(hasDraft(noteId) ? 'failed' : 'saved')
  const timer = useRef<number | undefined>(undefined)

  function save() {
    clearTimeout(timer.current)
    timer.current = undefined
    setStatus('saving')
    saveDraft(noteId).then(
      () => setStatus(hasDraft(noteId) ? 'saving' : 'saved'),
      () => setStatus('failed'),
    )
  }

  function change(changes: NoteChanges) {
    keepDraft(noteId, changes)
    setStatus('saving')
    clearTimeout(timer.current)
    timer.current = window.setTimeout(save, SAVE_DELAY)
  }

  useEffect(
    () => () => {
      if (timer.current === undefined) return
      clearTimeout(timer.current)
      saveDraft(noteId).catch(() => undefined)
    },
    [noteId],
  )

  return { status, save, change }
}

type LoadedNoteEditorProps = Partial<Omit<NoteEditorProps & DetailsEditorProps, 'noteId'>> & {
  note: Note
}

function LoadedNoteEditor({
  note,
  onTitleChange,
  onFileAdded,
  onDelete,
  onEmptyChange,
}: LoadedNoteEditorProps) {
  const [title, setTitle] = useState(note.title)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const { status, save, change } = useAutosave(note.id)
  const isTaskDetails = !onTitleChange

  // Files are only removed on closing, so that undo can still bring them back while editing.
  useEffect(() => {
    if (!isTaskDetails) return
    return () => removeUnusedFiles(note.id)
  }, [isTaskDetails, note.id])

  const editor = useEditor({
    extensions,
    content: note.content,
    onUpdate: ({ editor: current }) => {
      change({ content: current.getJSON() })
      onEmptyChange?.(current.isEmpty)
    },
    editorProps: {
      attributes: {
        'aria-label': onTitleChange ? 'Inhalt der Notiz' : 'Details',
        role: 'textbox',
        'aria-multiline': 'true',
      },
      handlePaste: (_view, event) => {
        const files = [...(event.clipboardData?.files ?? [])]
        // Office apps add a picture of copied text, but there the text itself is wanted.
        if (files.length === 0 || event.clipboardData?.types.includes('text/plain')) return false
        void insertFiles(files)
        return true
      },
      handleDrop: (view, event, _slice, moved) => {
        const files = [...(event.dataTransfer?.files ?? [])]
        if (moved || files.length === 0) return false
        event.preventDefault()
        const position = view.posAtCoords({ left: event.clientX, top: event.clientY })
        void insertFiles(files, position?.pos)
        return true
      },
    },
  })

  async function uploadFiles(files: File[]) {
    const uploaded: NoteFile[] = []
    setError('')
    setUploading(true)
    try {
      for (const file of files) {
        if (file.size > MAX_FILE_SIZE) {
          throw new Error(`„${file.name}“ ist zu groß. Erlaubt sind höchstens 50 MB.`)
        }
        const noteFile = await uploadNoteFile(note.id, file)
        uploaded.push(noteFile)
        onFileAdded?.(noteFile)
      }
    } catch (err) {
      setError((err as Error).message)
    }
    setUploading(false)
    return uploaded
  }

  async function insertFiles(files: File[], position?: number) {
    const current: Editor = editor
    const uploaded = await uploadFiles(files)
    if (uploaded.length === 0 || current.isDestroyed) return
    const content = createFileContent(uploaded)
    const chain = current.chain().focus()
    if (position === undefined) chain.insertContent(content).run()
    else chain.insertContentAt(Math.min(position, current.state.doc.content.size), content).run()
  }

  function changeTitle(value: string) {
    setTitle(value)
    onTitleChange?.(value)
    change({ title: value })
  }

  return (
    <NoteUploadContext value={uploadFiles}>
      {onTitleChange && (
        <>
          <Box
            sx={{ display: 'flex', alignItems: 'center', gap: 1, px: { xs: 2, sm: 3 }, pt: 2, pb: 1 }}
          >
            <InputBase
              value={title}
              onChange={(event) => changeTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return
                event.preventDefault()
                editor.commands.setTextSelection(0)
                editor.view.focus()
              }}
              placeholder="Neue Notiz"
              autoFocus={!note.title && !note.content}
              inputProps={{ 'aria-label': 'Titel der Notiz' }}
              sx={{ flex: 1, fontSize: 22, fontWeight: 700 }}
            />
            <Typography
              variant="body2"
              role="status"
              sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}
            >
              {uploading && 'Wird hochgeladen …'}
              {!uploading && status === 'saving' && 'Speichert …'}
              {!uploading && status === 'saved' && 'Gespeichert'}
            </Typography>
            <IconButton aria-label="Notiz löschen" onClick={onDelete}>
              <TrashIcon size={20} />
            </IconButton>
          </Box>
          <EditorToolbar editor={editor} onInsertFiles={insertFiles} />
        </>
      )}
      {status === 'failed' && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={save}>
              Erneut versuchen
            </Button>
          }
        >
          Deine letzten Änderungen sind noch nicht gespeichert.
        </Alert>
      )}
      {error && (
        <Alert severity="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      <Box sx={{ flex: 1, display: 'flex' }}>
        <Box sx={onTitleChange ? noteSx : detailsSx}>
          <EditorContent editor={editor} />
        </Box>
        {!onTitleChange && (
          <Box sx={{ display: 'flex', alignItems: 'center', alignSelf: 'flex-start', p: 1 }}>
            <Typography variant="body2" role="status" sx={{ color: 'text.secondary' }}>
              {uploading && 'Wird hochgeladen …'}
            </Typography>
            <FileInsertButtons onSelect={insertFiles} />
            <DrawingInsertButton editor={editor} />
          </Box>
        )}
      </Box>
    </NoteUploadContext>
  )
}
