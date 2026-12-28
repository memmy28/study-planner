import { useState, type SubmitEvent } from 'react'
import { Alert, Button, Paper, Stack, TextField } from '@mui/material'
import { updateDisplayName } from '../api/user.ts'
import { useAuth, useUser } from '../auth/useAuth.ts'

export default function DisplayNameForm() {
  const { displayName } = useUser()
  const { updateUser } = useAuth()
  const [name, setName] = useState(displayName)
  const [error, setError] = useState('')

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    try {
      const user = await updateDisplayName(name)
      updateUser(user)
      setName(user.displayName)
      setError('')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <Paper component="form" onSubmit={handleSubmit} sx={{ p: 2, mb: 2 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ alignItems: { sm: 'flex-start' } }}
      >
        <TextField
          label="Anzeigename ändern"
          name="displayName"
          size="small"
          value={name}
          onChange={(event) => setName(event.target.value)}
          helperText="Leer lassen, um deinen Google-Vornamen zu verwenden."
          slotProps={{ htmlInput: { maxLength: 50 } }}
          sx={{ flex: 1 }}
        />
        <Button
          type="submit"
          variant="contained"
          disabled={name.trim() === displayName}
          sx={{ height: 40 }}
        >
          Speichern
        </Button>
      </Stack>
    </Paper>
  )
}
