import { useState, type SubmitEvent } from 'react'
import { Alert, Button, Stack, TextField } from '@mui/material'
import { PlusIcon } from '@phosphor-icons/react'
import { createStudyCourse } from '../api/studyCourses.ts'
import { useAuth } from '../auth/useAuth.ts'

export default function StudyCourseForm() {
  const { updateUser } = useAuth()
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    setSaving(true)
    try {
      updateUser(await createStudyCourse(name))
      setName('')
      setError('')
    } catch (err) {
      setError((err as Error).message)
    }
    setSaving(false)
  }

  return (
    <>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Stack
        component="form"
        onSubmit={handleSubmit}
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
      >
        <TextField
          label="Name des Studiengangs"
          name="name"
          size="small"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          sx={{ flex: 1 }}
        />
        <Button type="submit" variant="contained" startIcon={<PlusIcon />} disabled={saving}>
          Hinzufügen
        </Button>
      </Stack>
    </>
  )
}
