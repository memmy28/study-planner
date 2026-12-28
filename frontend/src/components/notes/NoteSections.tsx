import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  Alert,
  Box,
  Button,
  GlobalStyles,
  IconButton,
  Tab,
  Tabs,
  Tooltip,
} from '@mui/material'
import { ArrowsInIcon, ArrowsOutIcon, PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import {
  createNote,
  createNoteSection,
  deleteNote,
  deleteNoteFile,
  deleteNoteSection,
  getNoteSections,
  renameNoteSection,
} from '../../api/notes.ts'
import { SIDEBAR_WIDTH } from '../../layout.ts'
import { discardDraft, waitForSaves } from '../../noteDrafts.ts'
import type { NoteSection, NoteSummary } from '../../types.ts'
import DeleteDialog from '../DeleteDialog.tsx'
import ModuleTasks from '../ModuleTasks.tsx'
import NoteSectionDialog from './NoteSectionDialog.tsx'
import NotesPanel from './NotesPanel.tsx'

const TASKS = 'todo'

type OpenDialog = 'add' | 'rename' | 'delete' | null

export default function NoteSections({ moduleId }: { moduleId: number }) {
  const [sections, setSections] = useState<NoteSection[] | null>(null)
  const [dialog, setDialog] = useState<OpenDialog>(null)
  const [fullPage, setFullPage] = useState(false)
  const [error, setError] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    waitForSaves()
      .then(() => getNoteSections(moduleId))
      .then(setSections)
      .catch((err: Error) => setError(err.message))
  }, [moduleId])

  useEffect(() => {
    if (!fullPage) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFullPage(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [fullPage])

  if (!sections) return error && <Alert severity="error">{error}</Alert>

  const tabParam = searchParams.get('bereich')
  const section =
    tabParam === TASKS
      ? undefined
      : (sections.find(({ id }) => String(id) === tabParam) ?? sections.at(0))
  const activeTab = section?.id ?? TASKS
  const tabs = [...sections, { id: TASKS, name: 'ToDo-Liste' }]

  const open = (bereich: number | typeof TASKS, notiz?: string) =>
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
      if (!section) return
      await renameNoteSection(section.id, name)
      updateSection(section.id, (item) => ({ ...item, name }))
    })

  const removeSection = () =>
    run(async () => {
      if (!section) return
      await deleteNoteSection(section.id)
      for (const { id } of section.notes) discardDraft(id)
      setSections((current) => current!.filter(({ id }) => id !== section.id))
    })

  const addNote = () =>
    run(async () => {
      if (!section) return
      const created = await createNote(section.id)
      updateSection(section.id, (item) => ({ ...item, notes: [...item.notes, created] }))
      open(section.id, String(created.id))
    })

  const removeNote = (noteId: number) =>
    run(async () => {
      if (!section) return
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

  return (
    <Box
      component="section"
      aria-label="Notizen und ToDos"
      sx={
        fullPage
          ? {
              position: 'fixed',
              inset: 0,
              left: { md: SIDEBAR_WIDTH },
              zIndex: 'appBar',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'auto',
              p: { xs: 2, sm: 3 },
              bgcolor: 'background.default',
            }
          : undefined
      }
    >
      {fullPage && <GlobalStyles styles={{ body: { overflow: 'hidden' } }} />}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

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
          value={activeTab}
          onChange={(_event, tab: number | typeof TASKS) => open(tab)}
          variant="scrollable"
          aria-label="Notizbereiche und ToDo-Liste"
        >
          {tabs.map(({ id, name }) => (
            <Tab
              key={id}
              value={id}
              label={name}
              id={`module-tab-${id}`}
              aria-controls={id === activeTab ? `module-tabpanel-${id}` : undefined}
              sx={{ textTransform: 'none', fontSize: 16, fontWeight: 600 }}
            />
          ))}
        </Tabs>
        {sections.length === 0 ? (
          <Button startIcon={<PlusIcon />} onClick={() => setDialog('add')}>
            Notizbereich hinzufügen
          </Button>
        ) : (
          <IconButton aria-label="Notizbereich hinzufügen" onClick={() => setDialog('add')}>
            <PlusIcon size={20} />
          </IconButton>
        )}
        <Box sx={{ display: 'flex', ml: 'auto' }}>
          {section && (
            <>
              <IconButton
                aria-label={`Notizbereich ${section.name} umbenennen`}
                onClick={() => setDialog('rename')}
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
          )}
          <Tooltip title={fullPage ? 'Vollbild beenden' : 'Vollbild'}>
            <IconButton
              aria-label={fullPage ? 'Vollbild beenden' : 'Im Vollbild anzeigen'}
              onClick={() => setFullPage(!fullPage)}
            >
              {fullPage ? <ArrowsInIcon size={20} /> : <ArrowsOutIcon size={20} />}
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Box
        role="tabpanel"
        id={`module-tabpanel-${activeTab}`}
        aria-labelledby={`module-tab-${activeTab}`}
        sx={fullPage ? { flex: { xs: '1 0 auto', sm: '1 1 0' }, minHeight: 0 } : undefined}
      >
        {section ? (
          <NotesPanel
            section={section}
            allSections={sections}
            fullPage={fullPage}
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
        ) : (
          <ModuleTasks moduleId={moduleId} />
        )}
      </Box>

      {(dialog === 'add' || dialog === 'rename') && (
        <NoteSectionDialog
          initialName={dialog === 'rename' && section ? section.name : ''}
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
