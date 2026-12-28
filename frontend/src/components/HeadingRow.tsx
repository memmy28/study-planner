import type { ReactNode } from 'react'
import { Box, Typography } from '@mui/material'

interface HeadingRowProps {
  variant: 'h1' | 'h2'
  title: string
  children: ReactNode
}

export default function HeadingRow({ variant, title, children }: HeadingRowProps) {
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
      <Typography variant={variant}>{title}</Typography>
      {children}
    </Box>
  )
}
