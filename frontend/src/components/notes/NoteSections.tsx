import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Alert, Box, Button, IconButton, Tab, Tabs, Typography } from '@mui/material'
import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import {
  createNote,
  createNoteSection,
  deleteNote,
  deleteNoteFile,
  deleteNoteSection,
  getNoteSections,
  renameNoteSection,
} from '../../api/notes.ts'
import { discardDraft, waitForSaves } from '../../noteDrafts.ts'
import type { NoteSection, NoteSummary } from '../../types.ts'
import DeleteDialog from '../DeleteDialog.tsx'
import NoteSectionDialog from './NoteSectionDialog.tsx'
import NotesPanel from './NotesPanel.tsx'

type OpenDialog = 'add' | 'rename' | 'delete' | null

export default function NoteSections({ moduleId }: { moduleId: number }) {
  const [sections, setSections] = useState<NoteSection[] | null>(null)
  const [dialog, setDialog] = useState<OpenDialog>(null)
  const [error, setError] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    waitForSaves()
      .then(() => getNoteSections(moduleId))
      .then(setSections)
      .catch((err: Error) => setError(err.message))
  }, [moduleId])

  if (!sections) return error && <Alert severity="error">{error}</Alert>

  const sectionId = Number(searchParams.get('bereich'))
  const section = sections.find(({ id }) => id === sectionId) ?? sections[0]

  const open = (bereich: number, notiz?: string) =>
    setSearchParams(
      { bereich: String(bereich), ...(notiz && { notiz }) },
      { replace: true, preventScrollReset: true },
    )

  const updateSection = (id: number, change: (section: NoteSection) => NoteSection) =>
    setSections((current) => current!.map((item) => (item.id === id ? change(item) : item)))

  const updateNote = (id: number, change: (note: NoteSummary) => NoteSummary) =>
    setSections((current) =>
      current!.map((item) => ({
        ...item,
        notes: item.notes.map((note) => (note.id === id ? change(note) : note)),
      })),
    )

  async function run(action: () => Promise<void>) {
    try {
      await action()
      setError('')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const addSection = (name: string) =>
    run(async () => {
      const created = await createNoteSection(moduleId, name)
      setSections((current) => [...current!, created])
      open(created.id)
    })

  const renameSection = (name: string) =>
    run(async () => {
      await renameNoteSection(section.id, name)
      updateSection(section.id, (item) => ({ ...item, name }))
    })

  const removeSection = () =>
    run(async () => {
      await deleteNoteSection(section.id)
      for (const { id } of section.notes) discardDraft(id)
      setSections((current) => current!.filter(({ id }) => id !== section.id))
    })

  const addNote = () =>
    run(async () => {
      const created = await createNote(section.id)
      updateSection(section.id, (item) => ({ ...item, notes: [...item.notes, created] }))
      open(section.id, String(created.id))
    })

  const removeNote = (noteId: number) =>
    run(async () => {
      await deleteNote(noteId)
      discardDraft(noteId)
      updateSection(section.id, (item) => ({
        ...item,
        notes: item.notes.filter(({ id }) => id !== noteId),
      }))
    })

  const removeFile = (noteId: number, fileId: number) =>
    run(async () => {
      await waitForSaves()
      await deleteNoteFile(fileId)
      updateNote(noteId, (note) => ({
        ...note,
        files: note.files.filter(({ id }) => id !== fileId),
      }))
    })

  const sectionActions = section && (
    <>
      <IconButton
        aria-label={`Notizbereich ${section.name} umbenennen`}
        onClick={() => setDialog('rename')}
        sx={{ ml: 'auto' }}
      >
        <PencilSimpleIcon size={20} />
      </IconButton>
      <IconButton
        aria-label={`Notizbereich ${section.name} löschen`}
        onClick={() => setDialog('delete')}
      >
        <TrashIcon size={20} />
      </IconButton>
    </>
  )
  const addButton = (
    <IconButton aria-label="Notizbereich hinzufügen" onClick={() => setDialog('add')}>
      <PlusIcon size={20} />
    </IconButton>
  )

  return (
    <Box component="section" aria-label="Notizen">
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {sections.length === 0 && (
        <>
          <Typography variant="h2" sx={{ mb: 2 }}>
            Notizen
          </Typography>
          <Typography sx={{ color: 'text.secondary', mb: 2 }}>
            Lege einen Notizbereich an, zum Beispiel „Vorlesung“ oder „Übung“.
          </Typography>
          <Button variant="outlined" startIcon={<PlusIcon />} onClick={() => setDialog('add')}>
            Notizbereich hinzufügen
          </Button>
        </>
      )}

      {sections.length === 1 && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
          <Typography variant="h2" sx={{ overflowWrap: 'anywhere', minWidth: 0 }}>
            {section.name}
          </Typography>
          {addButton}
          {sectionActions}
        </Box>
      )}

      {sections.length > 1 && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            mb: 3,
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Tabs
            value={section.id}
            onChange={(_event, id: number) => open(id)}
            variant="scrollable"
            aria-label="Notizbereiche"
          >
            {sections.map(({ id, name }) => (
              <Tab
                key={id}
                value={id}
                label={name}
                id={`note-tab-${id}`}
                aria-controls={id === section.id ? `note-tabpanel-${id}` : undefined}
                sx={{ textTransform: 'none', fontSize: 16, fontWeight: 600 }}
              />
            ))}
          </Tabs>
          {addButton}
          {sectionActions}
        </Box>
      )}

      {section && (
        <Box
          {...(sections.length > 1 && {
            role: 'tabpanel',
            id: `note-tabpanel-${section.id}`,
            'aria-labelledby': `note-tab-${section.id}`,
          })}
        >
          <NotesPanel
            section={section}
            allSections={sections}
            selected={searchParams.get('notiz')}
            onOpen={open}
            onAddNote={addNote}
            onDeleteNote={removeNote}
            onDeleteFile={removeFile}
            onTitleChange={(id, title) => updateNote(id, (note) => ({ ...note, title }))}
            onFileAdded={(id, file) =>
              updateNote(id, (note) => ({ ...note, files: [...note.files, file] }))
            }
          />
        </Box>
      )}

      {(dialog === 'add' || dialog === 'rename') && (
        <NoteSectionDialog
          initialName={dialog === 'rename' ? section.name : ''}
          onClose={() => setDialog(null)}
          onSubmit={dialog === 'rename' ? renameSection : addSection}
        />
      )}
      {section && (
        <DeleteDialog
          open={dialog === 'delete'}
          name={section.name}
          onClose={() => setDialog(null)}
          onDelete={removeSection}
        >
          Der Notizbereich wird mit allen Notizen und Dateien dauerhaft gelöscht. Das kannst du nicht
          rückgängig machen.
        </DeleteDialog>
      )}
    </Box>
  )
}
