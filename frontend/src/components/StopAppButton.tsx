import { useId, useState } from 'react'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'
import { PowerIcon } from '@phosphor-icons/react'
import { stopApp } from '../api/app.ts'
import { hasDrafts, waitForSaves } from '../noteDrafts.ts'
import CloudDialog from './CloudDialog.tsx'
import EmptyState from './EmptyState.tsx'

export default function StopAppButton() {
  const titleId = useId()
  const [status, setStatus] = useState<'running' | 'stopping' | 'stopped'>('running')
  const [error, setError] = useState('')

  async function stop() {
    setStatus('stopping')
    try {
      await waitForSaves()
      if (hasDrafts()) {
        throw new Error('Eine Notiz ist noch nicht gespeichert. Öffne sie und versuche es erneut.')
      }
      await stopApp()
      setStatus('stopped')
      // scripts/stop.ps1 recognizes the tab by this title and closes it.
      document.title = 'Study Planner beendet'
    } catch (err) {
      setError((err as Error).message)
      setStatus('running')
    }
  }

  return (
    <>
      <Button
        variant="contained"
        startIcon={<PowerIcon />}
        disabled={status !== 'running'}
        onClick={stop}
      >
        App beenden
      </Button>

      {error && (
        <CloudDialog open onClose={() => setError('')} aria-labelledby={titleId}>
          <DialogTitle id={titleId}>Beenden nicht möglich</DialogTitle>
          <DialogContent>
            <DialogContentText>{error}</DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button variant="contained" onClick={() => setError('')} autoFocus>
              OK
            </Button>
          </DialogActions>
        </CloudDialog>
      )}

      <Dialog
        fullScreen
        open={status === 'stopped'}
        aria-label="App beendet"
        slotProps={{ paper: { sx: { bgcolor: 'background.default', backgroundImage: 'none' } } }}
      >
        <EmptyState icon={PowerIcon}>
          Der Study Planner ist beendet. Du kannst diesen Tab jetzt schließen.
        </EmptyState>
      </Dialog>
    </>
  )
}
