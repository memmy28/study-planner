import { useState, type ChangeEvent, type SubmitEvent } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { Alert, Button, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { createSemester, updateSemester } from '../api/semesters.ts'
import { useAuth, useUser } from '../auth/useAuth.ts'
import type { Semester } from '../types.ts'

export default function SemesterFormPage() {
  const { courseId, semesterId } = useParams()
  const { studyCourses } = useUser()
  const { updateUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const semester = studyCourses
    .flatMap((course) => course.semesters)
    .find(({ id }) => id === Number(semesterId))
  const course = studyCourses.find(
    ({ id, semesters }) => id === Number(courseId) || (semester && semesters.includes(semester)),
  )

  const [form, setForm] = useState(() => ({
    kind: semester?.kind ?? '',
    year: String(semester?.year ?? new Date().getFullYear()),
    startDate: semester?.startDate ?? '',
    endDate: semester?.endDate ?? '',
  }))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  if (!course) return <Navigate to="/module" replace />

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [event.target.name]: event.target.value })

  // The key is "default" when this page was opened directly, so there is nothing to go back to.
  const goBack = () =>
    location.key === 'default' ? navigate('/module', { replace: true }) : navigate(-1)

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    if (!course) return
    setSaving(true)
    try {
      const input = { ...form, kind: form.kind as Semester['kind'], year: Number(form.year) }
      updateUser(
        semester ? await updateSemester(semester.id, input) : await createSemester(course.id, input),
      )
      goBack()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <>
      <Typography variant="h1">
        {semester ? 'Semester bearbeiten' : 'Neues Semester hinzufügen'}
      </Typography>
      <Typography sx={{ color: 'text.secondary', mt: 0.5, mb: 3 }}>{course.name}</Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Stack component="form" onSubmit={handleSubmit} spacing={2.5}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5}>
          <TextField
            select
            label="Art"
            name="kind"
            value={form.kind}
            onChange={handleChange}
            required
            fullWidth
          >
            <MenuItem value="winter">Wintersemester</MenuItem>
            <MenuItem value="summer">Sommersemester</MenuItem>
          </TextField>
          <TextField
            label="Jahr"
            name="year"
            value={form.year}
            onChange={handleChange}
            required
            fullWidth
            slotProps={{
              htmlInput: {
                inputMode: 'numeric',
                maxLength: 4,
                pattern: '[1-9][0-9]{3}',
                title: 'Vier Ziffern, zum Beispiel 2027',
              },
            }}
          />
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5}>
          <TextField
            label="Startdatum"
            name="startDate"
            type="date"
            value={form.startDate}
            onChange={handleChange}
            required
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            label="Enddatum"
            name="endDate"
            type="date"
            value={form.endDate}
            onChange={handleChange}
            required
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Stack>
        <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'flex-end' }}>
          <Button onClick={goBack}>Abbrechen</Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {semester ? 'Speichern' : 'Hinzufügen'}
          </Button>
        </Stack>
      </Stack>
    </>
  )
}
