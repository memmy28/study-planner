import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Alert, Box, Button, IconButton, Paper, Stack } from '@mui/material'
import { InfoIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { deleteModule, getModule, updateModuleStatus } from '../api/modules.ts'
import BackButton from '../components/BackButton.tsx'
import HeadingRow from '../components/HeadingRow.tsx'
import ModuleAccent from '../components/ModuleAccent.tsx'
import ModuleDeleteDialog from '../components/ModuleDeleteDialog.tsx'
import ModuleInfo from '../components/ModuleInfo.tsx'
import ModuleStatusMenu from '../components/ModuleStatusMenu.tsx'
import NoteSections from '../components/notes/NoteSections.tsx'
import type { Module, ModuleStatus } from '../types.ts'

export default function ModulePage() {
  const moduleId = Number(useParams().moduleId)
  const navigate = useNavigate()
  const [module, setModule] = useState<Module | null>(null)
  const [showDetails, setShowDetails] = useState(false)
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
    <ModuleAccent color={module?.color}>
      {(module || error) && <BackButton />}
      <Stack useFlexGap spacing={3}>
        {error && <Alert severity="error">{error}</Alert>}
        {module && (
          <>
            <Box>
              <HeadingRow title={module.name}>
                <Button
                  variant="outlined"
                  startIcon={<InfoIcon />}
                  aria-expanded={showDetails}
                  aria-controls={showDetails ? 'module-details' : undefined}
                  onClick={() => setShowDetails(!showDetails)}
                >
                  {showDetails ? 'Details ausblenden' : 'Details anzeigen'}
                </Button>
              </HeadingRow>
              <Box sx={{ mt: 1 }}>
                <ModuleStatusMenu status={module.status} onChange={changeStatus} />
              </Box>
            </Box>

            {showDetails && (
              <Paper
                id="module-details"
                sx={{
                  p: 2,
                  borderLeft: `4px solid ${module.color}`,
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 2,
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <ModuleInfo module={module} detailed />
                </Box>
                <Stack direction="row" spacing={1}>
                  <IconButton
                    component={Link}
                    to={`/modul/${moduleId}/bearbeiten`}
                    aria-label={`${module.name} bearbeiten`}
                  >
                    <PencilSimpleIcon size={20} />
                  </IconButton>
                  <IconButton
                    aria-label={`${module.name} löschen`}
                    onClick={() => setConfirming(true)}
                  >
                    <TrashIcon size={20} />
                  </IconButton>
                </Stack>
              </Paper>
            )}

            <NoteSections key={moduleId} moduleId={moduleId} />

            <ModuleDeleteDialog
              open={confirming}
              name={module.name}
              color={module.color}
              onClose={() => setConfirming(false)}
              onDelete={handleDelete}
            />
          </>
        )}
      </Stack>
    </ModuleAccent>
  )
}
