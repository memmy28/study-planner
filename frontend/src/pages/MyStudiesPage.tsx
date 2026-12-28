import { useState } from 'react'
import { Alert, Box, Button, List, ListItem, Paper } from '@mui/material'
import { PlusIcon } from '@phosphor-icons/react'
import { createSemester } from '../api/semesters.ts'
import { createStudyCourse } from '../api/studyCourses.ts'
import { useAuth, useUser } from '../auth/useAuth.ts'
import HeadingRow from '../components/HeadingRow.tsx'
import NameDialog from '../components/NameDialog.tsx'
import SemesterDialog from '../components/SemesterDialog.tsx'
import SemesterItem from '../components/SemesterItem.tsx'
import StudyCourseItem from '../components/StudyCourseItem.tsx'
import type { User } from '../types.ts'

export default function MyStudiesPage() {
  const { studyCourse, studyCourses } = useUser()
  const { updateUser } = useAuth()
  const [adding, setAdding] = useState(false)
  const [extendedCourseId, setExtendedCourseId] = useState<number | null>(null)
  const [error, setError] = useState('')

  async function save(action: () => Promise<User>) {
    try {
      updateUser(await action())
      setError('')
      return true
    } catch (err) {
      setError((err as Error).message)
      return false
    }
  }

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <HeadingRow variant="h1" title="Mein Studium">
          <Button variant="contained" startIcon={<PlusIcon />} onClick={() => setAdding(true)}>
            Neuen Studiengang hinzufügen
          </Button>
        </HeadingRow>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {studyCourses.map((course) => (
        <Paper key={course.id} sx={{ mb: 2 }}>
          <List disablePadding>
            <StudyCourseItem course={course} active={course.id === studyCourse?.id} onSave={save} />
            {course.semesters.map((semester) => (
              <SemesterItem key={semester.id} semester={semester} onSave={save} />
            ))}
            <ListItem sx={{ pl: 3 }}>
              <Button
                size="small"
                startIcon={<PlusIcon />}
                onClick={() => setExtendedCourseId(course.id)}
              >
                Neues Semester hinzufügen
              </Button>
            </ListItem>
          </List>
        </Paper>
      ))}

      {extendedCourseId !== null && (
        <SemesterDialog
          onSave={(semester) => createSemester(extendedCourseId, semester)}
          onClose={() => setExtendedCourseId(null)}
        />
      )}
      {adding && (
        <NameDialog
          title="Neuer Studiengang"
          onClose={() => setAdding(false)}
          onSubmit={(name) => save(() => createStudyCourse(name))}
        />
      )}
    </>
  )
}
