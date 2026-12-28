import type { ReactNode } from 'react'
import { Box, Typography } from '@mui/material'

interface HeadingRowProps {
  variant: 'h1' | 'h2'
  title: string
  badge?: ReactNode
  children?: ReactNode
}

export default function HeadingRow({ variant, title, badge, children }: HeadingRowProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.5,
      }}
    >
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, minWidth: 0 }}>
        <Typography variant={variant} sx={{ overflowWrap: 'anywhere', minWidth: 0 }}>
          {title}
        </Typography>
        {badge}
      </Box>
      {children}
    </Box>
  )
}
