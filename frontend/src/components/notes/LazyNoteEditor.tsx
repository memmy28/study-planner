import { Component, lazy, Suspense, type ComponentProps, type ReactNode } from 'react'
import { Box, Button, Stack, Typography } from '@mui/material'
import { ArrowClockwiseIcon, PlugsIcon } from '@phosphor-icons/react'

const NoteEditor = lazy(() => import('./NoteEditor.tsx'))

class EditorErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <Stack
        role="alert"
        spacing={1.5}
        sx={{ flex: 1, alignItems: 'center', justifyContent: 'center', p: 4, textAlign: 'center' }}
      >
        <Box
          sx={{
            display: 'grid',
            placeItems: 'center',
            width: 64,
            height: 64,
            borderRadius: '50%',
            color: 'primary.main',
            bgcolor: (theme) => theme.alpha(theme.vars.palette.primary.main, 0.15),
          }}
        >
          <PlugsIcon size={32} />
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 600 }}>Der Editor konnte nicht geladen werden</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Prüfe deine Verbindung und lade die Seite neu.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<ArrowClockwiseIcon />}
          onClick={() => window.location.reload()}
        >
          Neu laden
        </Button>
      </Stack>
    )
  }
}

export default function LazyNoteEditor(props: ComponentProps<typeof NoteEditor>) {
  return (
    <EditorErrorBoundary>
      <Suspense>
        <NoteEditor {...props} />
      </Suspense>
    </EditorErrorBoundary>
  )
}
