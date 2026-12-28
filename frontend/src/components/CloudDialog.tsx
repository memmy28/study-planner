import { Dialog, type DialogProps } from '@mui/material'
import CloudSurface from './CloudSurface.tsx'
import { CLOUD_PADDING } from './cloudPath.ts'

const SIDE_PADDING = { xs: `${CLOUD_PADDING.left + 22}px`, sm: `${CLOUD_PADDING.left + 36}px` }

const paperSx = {
  width: 'calc(100% - 32px)',
  maxWidth: 520,
  m: 2,
  overflow: 'visible',
  background: 'none',
  boxShadow: 'none',
  '& form': { display: 'flex', flexDirection: 'column', minHeight: 0 },
  '& .MuiDialogTitle-root': { pt: `${CLOUD_PADDING.top + 24}px`, px: SIDE_PADDING },
  '& .MuiDialogContent-root': { px: SIDE_PADDING },
  '& .MuiDialogActions-root': { px: SIDE_PADDING, pb: `${CLOUD_PADDING.bottom + 34}px` },
}

export default function CloudDialog(props: Omit<DialogProps, 'slotProps'>) {
  return <Dialog {...props} slotProps={{ paper: { component: CloudSurface, sx: paperSx } }} />
}
