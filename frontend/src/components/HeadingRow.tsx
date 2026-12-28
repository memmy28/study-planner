import type { ReactNode } from 'react'
import { Box, Typography } from '@mui/material'

// Shrinks with the space beside the sidebar, so that a long semester title and a button fit.
const SINGLE_ROW_FONT_SIZE = { md: 'clamp(1.75rem, calc((100vw - 560px) / 13), 3.1rem)' }

interface HeadingRowProps {
  variant: 'h1' | 'h2'
  title: string
  badge?: ReactNode
  singleRow?: boolean
  children?: ReactNode
}

export default function HeadingRow({
  variant,
  title,
  badge,
  singleRow,
  children,
}: HeadingRowProps) {
  const flexWrap = singleRow ? { xs: 'wrap', md: 'nowrap' } : 'wrap'

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap,
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.5,
      }}
    >
      <Box sx={{ display: 'flex', flexWrap, alignItems: 'center', gap: 1, minWidth: 0 }}>
        <Typography
          variant={variant}
          sx={{
            overflowWrap: 'anywhere',
            minWidth: 0,
            fontSize: singleRow ? SINGLE_ROW_FONT_SIZE : undefined,
          }}
        >
          {title}
        </Typography>
        {badge}
      </Box>
      {children}
    </Box>
  )
}
