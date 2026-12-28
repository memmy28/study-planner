import { useState } from 'react'
import { Box, Button, List, ListItemButton, ListItemText, Paper } from '@mui/material'
import { NoteIcon, PlusIcon } from '@phosphor-icons/react'
import { formatNoteTitle } from '../../format.ts'
import type { NoteFile, NoteSection } from '../../types.ts'
import DeleteDialog from '../DeleteDialog.tsx'
import EmptyState from '../EmptyState.tsx'
import DocumentList from './DocumentList.tsx'
import LazyNoteEditor from './LazyNoteEditor.tsx'

const DOCUMENTS = 'dokumente'
const MIN_HEIGHT = 480
// Space taken by the heading, the tabs and the page padding, so that the panel ends within the window.
const SPACE_AROUND_PANEL = 330

interface NotesPanelProps {
  section: NoteSection
  allSections: NoteSection[]
  fullPage: boolean
  selected: string | null
  onOpen: (sectionId: number, selected: string) => void
  onAddNote: () => void
  onDeleteNote: (noteId: number) => void
  onDeleteFile: (noteId: number, fileId: number) => void
  onTitleChange: (noteId: number, title: string) => void
  onFileAdded: (noteId: number, file: NoteFile) => void
}

export default function NotesPanel({
  section,
  allSections,
  fullPage,
  selected,
  onOpen,
  onAddNote,
  onDeleteNote,
  onDeleteFile,
  onTitleChange,
  onFileAdded,
}: NotesPanelProps) {
  const [confirming, setConfirming] = useState(false)
  const { id: sectionId, notes } = section
  const showDocuments = selected === DOCUMENTS
  const note = showDocuments
    ? undefined
    : (notes.find(({ id }) => String(id) === selected) ?? notes[0])

  const entries = [
    ...notes.map(({ id, title }) => ({ key: String(id), label: formatNoteTitle(title) })),
    { key: DOCUMENTS, label: 'Dokumente' },
  ]
  const activeKey = showDocuments ? DOCUMENTS : String(note?.id)

  return (
    <Paper
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '200px minmax(0, 1fr)' },
        gridTemplateRows: { sm: 'minmax(0, 1fr)' },
        ...(fullPage
          ? { height: { sm: '100%' } }
          : {
              minHeight: MIN_HEIGHT,
              maxHeight: { sm: `max(${MIN_HEIGHT}px, calc(100dvh - ${SPACE_AROUND_PANEL}px))` },
            }),
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          p: 1.5,
          borderStyle: 'solid',
          borderWidth: { xs: '0 0 1px', sm: '0 1px 0 0' },
          borderColor: 'divider',
          minHeight: 0,
        }}
      >
        <List
          component="nav"
          aria-label="Notizen"
          disablePadding
          sx={{ mb: 2, minHeight: 0, overflowY: { sm: 'auto' } }}
        >
          {entries.map(({ key, label }) => (
            <ListItemButton
              key={key}
              selected={key === activeKey}
              aria-current={key === activeKey ? 'page' : undefined}
              onClick={() => onOpen(sectionId, key)}
              sx={{
                borderRadius: 1,
                py: 0.5,
                color: key === activeKey ? 'primary.main' : 'text.primary',
              }}
            >
              <ListItemText
                primary={label}
                slotProps={{ primary: { noWrap: true, sx: { fontSize: 15 } } }}
              />
            </ListItemButton>
          ))}
        </List>
        <Button variant="outlined" startIcon={<PlusIcon />} onClick={onAddNote} sx={{ mt: 'auto', flexShrink: 0 }}>
          Neue Notiz
        </Button>
      </Box>

      <Box
        sx={{
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          overflowY: { sm: 'auto' },
        }}
      >
        {showDocuments && (
          <DocumentList
            sections={allSections}
            onOpenNote={(openSectionId, noteId) => onOpen(openSectionId, String(noteId))}
            onDelete={onDeleteFile}
          />
        )}
        {!showDocuments && !note && (
          <EmptyState icon={NoteIcon}>Hier gibt es noch keine Notizen.</EmptyState>
        )}
        {note && (
          <>
            <LazyNoteEditor
              key={note.id}
              noteId={note.id}
              onTitleChange={(title) => onTitleChange(note.id, title)}
              onFileAdded={(file) => onFileAdded(note.id, file)}
              onDelete={() => setConfirming(true)}
            />
            <DeleteDialog
              open={confirming}
              name={formatNoteTitle(note.title)}
              onClose={() => setConfirming(false)}
              onDelete={() => onDeleteNote(note.id)}
            >
              Die Notiz wird mit allen Dateien dauerhaft gelöscht. Das kannst du nicht rückgängig
              machen.
            </DeleteDialog>
          </>
        )}
      </Box>
    </Paper>
  )
}
