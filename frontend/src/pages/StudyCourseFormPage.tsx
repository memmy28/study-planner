import { Alert } from '@mui/material'
import PageHeading from '../components/PageHeading.tsx'
import StudyCourseForm from '../components/StudyCourseForm.tsx'

export default function StudyCourseFormPage() {
  return (
    <>
      <PageHeading title="Studiengang" sx={{ mb: 3 }} />
      <Alert severity="info" sx={{ mb: 3 }}>
        Du kannst den Study Planner erst nutzen, wenn du einen Studiengang hinzugefügt hast.
      </Alert>
      <StudyCourseForm />
    </>
  )
}
