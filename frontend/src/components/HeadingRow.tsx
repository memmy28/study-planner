import type { ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import HeadingStars from './HeadingStars.tsx'
import PageHeading from './PageHeading.tsx'

// Shrinks with the space beside the sidebar, so that a long semester title and a button fit.
const SINGLE_ROW_FONT_SIZE = { md: 'clamp(1.75rem, calc((100vw - 640px) / 13), 3.1rem)' }

interface HeadingRowProps {
  title: string
  badge?: ReactNode
  singleRow?: boolean
  children?: ReactNode
}

export default function HeadingRow({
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
        {badge ? (
          <>
            <Typography
              variant="h1"
              sx={{
                overflowWrap: 'anywhere',
                minWidth: 0,
                fontSize: singleRow ? SINGLE_ROW_FONT_SIZE : undefined,
              }}
            >
              {title}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
              {badge}
              <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                <HeadingStars key={title} />
              </Box>
            </Box>
          </>
        ) : (
          <PageHeading title={title} />
        )}
      </Box>
      {children}
    </Box>
  )
}
