import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Alert, Box, Button } from '@mui/material'
import { ArrowLeftIcon } from '@phosphor-icons/react'
import { deleteModule, getModule } from '../api/modules.ts'
import HeadingRow from '../components/HeadingRow.tsx'
import ModuleCard from '../components/ModuleCard.tsx'
import type { Module } from '../types.ts'
import { useGoBack } from '../useGoBack.ts'

export default function ModulePage() {
  const moduleId = Number(useParams().moduleId)
  const navigate = useNavigate()
  const goBack = useGoBack()
  const [module, setModule] = useState<Module | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getModule(moduleId)
      .then(setModule)
      .catch((err: Error) => setError(err.message))
  }, [moduleId])

  async function handleDelete() {
    try {
      await deleteModule(moduleId)
      navigate('/module', { replace: true })
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <>
      <HeadingRow variant="h1" title="Modul">
        <Button startIcon={<ArrowLeftIcon />} onClick={goBack}>
          Zurück
        </Button>
      </HeadingRow>
      <Box sx={{ mt: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}
        {module && <ModuleCard module={module} detailed onDelete={handleDelete} />}
      </Box>
    </>
  )
}
