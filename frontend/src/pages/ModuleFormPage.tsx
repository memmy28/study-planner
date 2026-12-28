import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { Alert, Typography } from '@mui/material'
import { createModule, getModule, getProfessors, updateModule } from '../api/modules.ts'
import { useUser } from '../auth/useAuth.ts'
import ModuleForm from '../components/ModuleForm.tsx'
import type { ModuleInput, ModuleStatus, Professor } from '../types.ts'
import { useGoBack } from '../useGoBack.ts'

const createEmptyModule = (semesterId: number): ModuleInput => ({
  name: '',
  color: '#e06161',
  status: '' as ModuleStatus,
  semesterIds: [semesterId],
  professor: null,
  lectures: [],
  grades: [],
})

interface FormData {
  module: ModuleInput
  professors: Professor[]
}

export default function ModuleFormPage() {
  const params = useParams()
  const moduleId = params.moduleId ? Number(params.moduleId) : null
  const semesterId = Number(params.semesterId)
  const { studyCourses } = useUser()
  const goBack = useGoBack()
  const [data, setData] = useState<FormData | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      moduleId === null ? createEmptyModule(semesterId) : getModule(moduleId),
      getProfessors(),
    ])
      .then(([module, professors]) => setData({ module, professors }))
      .catch((err: Error) => setError(err.message))
  }, [moduleId, semesterId])

  if (error) return <Alert severity="error">{error}</Alert>
  if (!data) return null

  const course = studyCourses.find(({ semesters }) =>
    semesters.some(({ id }) => data.module.semesterIds.includes(id)),
  )
  if (!course) return <Navigate to="/module" replace />

  async function save(module: ModuleInput) {
    await (moduleId === null ? createModule(module) : updateModule(moduleId, module))
    goBack()
  }

  return (
    <>
      <Typography variant="h1">
        {moduleId === null ? 'Neues Modul hinzufügen' : 'Modul bearbeiten'}
      </Typography>
      <Typography sx={{ color: 'text.secondary', mt: 0.5, mb: 3 }}>{course.name}</Typography>
      <ModuleForm
        initialModule={data.module}
        professors={data.professors}
        semesters={course.semesters}
        submitLabel={moduleId === null ? 'Hinzufügen' : 'Speichern'}
        onSubmit={save}
        onCancel={goBack}
      />
    </>
  )
}
