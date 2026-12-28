import { Button } from '@mui/material'
import { ArrowLeftIcon } from '@phosphor-icons/react'
import { useGoBack } from '../useGoBack.ts'

export default function BackButton() {
  const goBack = useGoBack()

  return (
    <Button
      size="small"
      startIcon={<ArrowLeftIcon />}
      onClick={goBack}
      sx={{ alignSelf: 'flex-start', mb: 1 }}
    >
      Zurück
    </Button>
  )
}
