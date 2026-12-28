import { Box, Typography } from '@mui/material'
import type { Icon as IconType } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: IconType
  children: ReactNode
}

export default function EmptyState({ icon: Icon, children }: EmptyStateProps) {
  return (
    <Box sx={{ py: 10, textAlign: 'center', color: 'text.secondary' }}>
      <Icon size={44} weight="light" />
      <Typography sx={{ mt: 1 }}>{children}</Typography>
    </Box>
  )
}
