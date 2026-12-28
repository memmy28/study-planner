import { Alert, Typography } from '@mui/material'
import StudyCourseForm from '../components/StudyCourseForm.tsx'

export default function StudyCourseFormPage() {
  return (
    <>
      <Typography variant="h1" sx={{ mb: 3 }}>
        Studiengang
      </Typography>
      <Alert severity="info" sx={{ mb: 3 }}>
        Du kannst den Study Planner erst nutzen, wenn du einen Studiengang hinzugefügt hast.
      </Alert>
      <StudyCourseForm />
    </>
  )
}
