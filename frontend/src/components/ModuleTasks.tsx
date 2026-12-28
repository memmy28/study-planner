import { Typography } from '@mui/material'
import TaskSection from './TaskSection.tsx'

export default function ModuleTasks({ moduleId }: { moduleId: number }) {
  return (
    <TaskSection
      moduleId={moduleId}
      emptyState={
        <Typography sx={{ p: 2, color: 'text.secondary' }}>
          Für dieses Modul steht gerade nichts an.
        </Typography>
      }
    />
  )
}
