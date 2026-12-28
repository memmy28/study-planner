import type { ReactNode } from 'react'
import { Box } from '@mui/material'

export default function FieldGrid({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(190px, 100%), 1fr))',
        gap: 2,
      }}
    >
      {children}
    </Box>
  )
}
