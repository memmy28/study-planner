import DeleteDialog from './DeleteDialog.tsx'

interface ModuleDeleteDialogProps {
  open: boolean
  name: string
  onClose: () => void
  onDelete: () => void
}

export default function ModuleDeleteDialog(props: ModuleDeleteDialogProps) {
  return (
    <DeleteDialog {...props}>
      Das Modul wird mit allen Vorlesungen, Leistungsnachweisen, Noten, ToDos, Notizen und Dateien
      dauerhaft gelöscht. Das kannst du nicht rückgängig machen.
    </DeleteDialog>
  )
}
