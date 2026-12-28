import { useState } from 'react'
import {
  Box,
  IconButton,
  Link,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material'
import { FilesIcon, TrashIcon } from '@phosphor-icons/react'
import { getFileUrl } from '../../api/notes.ts'
import { formatFileSize, formatNoteTitle } from '../../format.ts'
import type { NoteFile, NoteSection } from '../../types.ts'
import DeleteDialog from '../DeleteDialog.tsx'
import EmptyState from '../EmptyState.tsx'
import FileKindIcon from './FileKindIcon.tsx'

interface DocumentListProps {
  sections: NoteSection[]
  onOpenNote: (sectionId: number, noteId: number) => void
  onDelete: (noteId: number, fileId: number) => void
}

export default function DocumentList({ sections, onOpenNote, onDelete }: DocumentListProps) {
  const [deleting, setDeleting] = useState<{ noteId: number; file: NoteFile } | null>(null)

  const filledSections = sections
    .map((section) => ({ ...section, notes: section.notes.filter(({ files }) => files.length > 0) }))
    .filter(({ notes }) => notes.length > 0)

  if (filledSections.length === 0) {
    return (
      <EmptyState icon={FilesIcon}>
        Hier erscheinen alle Bilder und Dokumente aus deinen Notizen.
      </EmptyState>
    )
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography component="h3" sx={{ fontSize: 22, fontWeight: 700 }}>
        Dokumente
      </Typography>
      {filledSections.map(({ id: sectionId, name, notes }) => (
        <Box key={sectionId} sx={{ mt: 2.5 }}>
          <Typography component="h4" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
            {name}
          </Typography>
          {notes.map(({ id: noteId, title, files }) => (
            <Box key={noteId} sx={{ mt: 1 }}>
              <Link
                component="button"
                underline="hover"
                onClick={() => onOpenNote(sectionId, noteId)}
                sx={{ color: 'text.secondary', textAlign: 'left' }}
              >
                {formatNoteTitle(title)}
              </Link>
              <List disablePadding>
                {files.map((file) => (
                  <ListItem
                    key={file.id}
                    disableGutters
                    secondaryAction={
                      <IconButton
                        edge="end"
                        aria-label={`${file.name} löschen`}
                        onClick={() => setDeleting({ noteId, file })}
                      >
                        <TrashIcon size={20} />
                      </IconButton>
                    }
                  >
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <FileKindIcon kind={file.kind} />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Link href={getFileUrl(file.id)} target="_blank" underline="hover">
                          {file.name}
                        </Link>
                      }
                      secondary={formatFileSize(file.size)}
                      sx={{ overflowWrap: 'anywhere' }}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          ))}
        </Box>
      ))}
      <DeleteDialog
        open={deleting !== null}
        name={deleting?.file.name ?? ''}
        onClose={() => setDeleting(null)}
        onDelete={() => deleting && onDelete(deleting.noteId, deleting.file.id)}
      >
        Die Datei wird dauerhaft gelöscht und auch aus der Notiz entfernt. Das kannst du nicht
        rückgängig machen.
      </DeleteDialog>
    </Box>
  )
}
