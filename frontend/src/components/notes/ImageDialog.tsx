import { Box, Dialog, IconButton } from '@mui/material'
import { XIcon } from '@phosphor-icons/react'
import { getFileUrl } from '../../api/notes.ts'
import type { FileReference } from './fileNodes.ts'

interface ImageDialogProps {
  image: FileReference
  open: boolean
  onClose: () => void
}

export default function ImageDialog({ image, open, onClose }: ImageDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      onClick={onClose}
      maxWidth={false}
      aria-label={image.name}
      slotProps={{
        paper: { sx: { m: 2, maxHeight: 'none', bgcolor: 'transparent', backgroundImage: 'none' } },
        backdrop: { sx: { bgcolor: 'rgba(0, 0, 0, 0.85)' } },
      }}
    >
      <Box
        component="img"
        src={getFileUrl(image.fileId)}
        alt={image.name}
        sx={{
          display: 'block',
          maxWidth: '100%',
          maxHeight: 'calc(100dvh - 32px)',
          objectFit: 'contain',
        }}
      />
      <IconButton
        aria-label="Schließen"
        onClick={onClose}
        sx={{
          position: 'fixed',
          top: 12,
          right: 12,
          color: 'common.white',
          bgcolor: 'rgba(0, 0, 0, 0.5)',
          '&:hover, &.Mui-focusVisible': { bgcolor: 'rgba(0, 0, 0, 0.8)' },
        }}
      >
        <XIcon size={24} />
      </IconButton>
    </Dialog>
  )
}
