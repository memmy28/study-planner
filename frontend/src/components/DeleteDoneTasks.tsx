import { useState } from 'react'
import { Button } from '@mui/material'
import { TrashIcon } from '@phosphor-icons/react'
import type { Task } from '../types.ts'
import DeleteDialog from './DeleteDialog.tsx'

interface DeleteDoneTasksProps {
  tasks: Task[]
  onDelete: (tasks: Task[]) => void
}

export default function DeleteDoneTasks({ tasks, onDelete }: DeleteDoneTasksProps) {
  const [confirming, setConfirming] = useState(false)
  const [selected, setSelected] = useState<Task[]>([])
  const doneTasks = tasks.filter(({ done }) => done)

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<TrashIcon />}
        disabled={doneTasks.length === 0}
        onClick={() => {
          setSelected(doneTasks)
          setConfirming(true)
        }}
        sx={{ flexShrink: 0, alignSelf: { xs: 'flex-end', sm: 'center' } }}
      >
        Erledigte ToDos löschen
      </Button>
      <DeleteDialog
        open={confirming}
        name={selected.length === 1 ? '1 erledigtes ToDo' : `${selected.length} erledigte ToDos`}
        onClose={() => setConfirming(false)}
        onDelete={() => onDelete(selected)}
      >
        Alle angezeigten erledigten ToDos werden mit ihren Details und Dateien dauerhaft gelöscht.
        Das kannst du nicht rückgängig machen.
      </DeleteDialog>
    </>
  )
}
