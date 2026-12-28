import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Stack,
  Typography,
} from '@mui/material'
import { ArrowLeftIcon, CaretDownIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { deleteModule, getModule, updateModuleStatus } from '../api/modules.ts'
import HeadingRow from '../components/HeadingRow.tsx'
import ModuleDeleteDialog from '../components/ModuleDeleteDialog.tsx'
import ModuleInfo from '../components/ModuleInfo.tsx'
import ModuleStatusMenu from '../components/ModuleStatusMenu.tsx'
import ModuleTasks from '../components/ModuleTasks.tsx'
import NoteSections from '../components/notes/NoteSections.tsx'
import type { Module, ModuleStatus } from '../types.ts'
import { useGoBack } from '../useGoBack.ts'

export default function ModulePage() {
  const moduleId = Number(useParams().moduleId)
  const navigate = useNavigate()
  const goBack = useGoBack()
  const [module, setModule] = useState<Module | null>(null)
  const [confirming, setConfirming] = useState(false)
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

  async function changeStatus(status: ModuleStatus) {
    try {
      setModule(await updateModuleStatus(moduleId, status))
      setError('')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <>
      <Button
        size="small"
        startIcon={<ArrowLeftIcon />}
        onClick={goBack}
        sx={{ alignSelf: 'flex-start', mb: 1 }}
      >
        Zurück
      </Button>
      <Stack spacing={3}>
        {error && <Alert severity="error">{error}</Alert>}
        {module && (
          <>
            <Box>
              <HeadingRow variant="h1" title={module.name}>
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="outlined"
                    startIcon={<PencilSimpleIcon />}
                    component={Link}
                    to={`/modul/${moduleId}/bearbeiten`}
                  >
                    Bearbeiten
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<TrashIcon />}
                    onClick={() => setConfirming(true)}
                  >
                    Löschen
                  </Button>
                </Stack>
              </HeadingRow>
              <Box sx={{ mt: 1 }}>
                <ModuleStatusMenu status={module.status} onChange={changeStatus} />
              </Box>
            </Box>

            <Accordion
              disableGutters
              sx={{
                borderLeft: `4px solid ${module.color}`,
                borderRadius: 1,
                '&::before': { display: 'none' },
              }}
            >
              <AccordionSummary expandIcon={<CaretDownIcon />}>
                <Typography component="span" sx={{ fontWeight: 600 }}>
                  Allgemeine Infos
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <ModuleInfo module={module} detailed />
              </AccordionDetails>
            </Accordion>

            <ModuleTasks key={`tasks-${moduleId}`} moduleId={moduleId} />
            <NoteSections key={`notes-${moduleId}`} moduleId={moduleId} />

            <ModuleDeleteDialog
              open={confirming}
              name={module.name}
              onClose={() => setConfirming(false)}
              onDelete={handleDelete}
            />
          </>
        )}
      </Stack>
    </>
  )
}
