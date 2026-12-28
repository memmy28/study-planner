import { Box, Typography } from '@mui/material'
import type { Icon as IconType } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: IconType
  children: ReactNode
}

export default function EmptyState({ icon: Icon, children }: EmptyStateProps) {
  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
        py: 4,
        textAlign: 'center',
        color: 'text.secondary',
      }}
    >
      <Icon size={56} weight="light" />
      <Typography>{children}</Typography>
    </Box>
  )
}
