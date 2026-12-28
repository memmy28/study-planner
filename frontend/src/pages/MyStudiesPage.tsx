import { useState } from 'react'
import { Alert, List, Paper, Typography } from '@mui/material'
import { useAuth, useUser } from '../auth/useAuth.ts'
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

      <Paper sx={{ mb: 4 }}>
        <List disablePadding>
          {studyCourses.map((course, index) => (
            <StudyCourseItem
              key={course.id}
              course={course}
              active={course.id === studyCourse?.id}
              divider={index < studyCourses.length - 1}
              onSave={save}
            />
          ))}
        </List>
      </Paper>

      <Typography variant="h2" sx={{ fontSize: '1.1rem', fontWeight: 600, mb: 2 }}>
        Weiteren Studiengang hinzufügen
      </Typography>
      <StudyCourseForm />
    </>
  )
}
