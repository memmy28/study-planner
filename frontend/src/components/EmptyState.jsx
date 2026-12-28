import { Box, Typography } from '@mui/material'

export default function EmptyState({ icon: Icon, children }) {
  return (
    <Box sx={{ py: 10, textAlign: 'center', color: 'text.secondary' }}>
      <Icon size={44} weight="light" />
      <Typography sx={{ mt: 1 }}>{children}</Typography>
    </Box>
  )
}
