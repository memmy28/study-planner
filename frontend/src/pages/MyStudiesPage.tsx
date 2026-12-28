import { useState } from 'react'
import { Link } from 'react-router'
import { Alert, Button, List, ListItem, Paper, Typography } from '@mui/material'
import { PlusIcon } from '@phosphor-icons/react'
import { useAuth, useUser } from '../auth/useAuth.ts'
import SemesterItem from '../components/SemesterItem.tsx'
import StudyCourseForm from '../components/StudyCourseForm.tsx'
import StudyCourseItem from '../components/StudyCourseItem.tsx'
import type { User } from '../types.ts'

export default function MyStudiesPage() {
  const { studyCourse, studyCourses } = useUser()
  const { updateUser } = useAuth()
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
      <Typography variant="h1" sx={{ mb: 3 }}>
        Mein Studium
      </Typography>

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
              <SemesterItem
                key={semester.id}
                semester={semester}
                courseName={course.name}
                onSave={save}
              />
            ))}
            <ListItem sx={{ pl: 3 }}>
              <Button
                component={Link}
                to={`/studium/${course.id}/semester/neu`}
                size="small"
                startIcon={<PlusIcon />}
              >
                Neues Semester hinzufügen
              </Button>
            </ListItem>
          </List>
        </Paper>
      ))}

      <Typography variant="h2" sx={{ mt: 4, mb: 2 }}>
        Weiteren Studiengang hinzufügen
      </Typography>
      <StudyCourseForm />
    </>
  )
}
