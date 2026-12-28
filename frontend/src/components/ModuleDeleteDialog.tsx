import { getModuleAccent } from '../color.ts'
import DeleteDialog from './DeleteDialog.tsx'

interface ModuleDeleteDialogProps {
  open: boolean
  name: string
  color: string
  onClose: () => void
  onDelete: () => void
}

export default function ModuleDeleteDialog({ color, ...props }: ModuleDeleteDialogProps) {
  return (
    <DeleteDialog {...props} sx={getModuleAccent(color)}>
      Das Modul wird mit allen Vorlesungen, Leistungsnachweisen, Noten, ToDos, Notizen und Dateien
      dauerhaft gelöscht. Das kannst du nicht rückgängig machen.
    </DeleteDialog>
  )
}
