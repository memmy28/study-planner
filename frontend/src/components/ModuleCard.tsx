import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import { Box, Chip, IconButton, Link, Paper, Typography } from '@mui/material'
import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { MODULE_STATUS_LABELS } from '../labels.ts'
import type { Module } from '../types.ts'
import ModuleDeleteDialog from './ModuleDeleteDialog.tsx'
import ModuleInfo from './ModuleInfo.tsx'

interface ModuleCardProps {
  module: Module
  onDelete: () => void
}

export default function ModuleCard({ module, onDelete }: ModuleCardProps) {
  const [confirming, setConfirming] = useState(false)
  const { id, name, color, status } = module

  return (
    <Paper component="article" sx={{ p: 2, borderLeft: `4px solid ${color}` }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
        <Typography component="h3" sx={{ fontWeight: 600, overflowWrap: 'anywhere', minWidth: 0 }}>
          <Link
            component={RouterLink}
            to={`/modul/${id}`}
            underline="hover"
            sx={{ color: 'text.primary' }}
          >
            {name}
          </Link>
        </Typography>
        <Chip size="small" label={MODULE_STATUS_LABELS[status]} />
        <IconButton
          component={RouterLink}
          to={`/modul/${id}/bearbeiten`}
          aria-label={`${name} bearbeiten`}
          sx={{ ml: 'auto' }}
        >
          <PencilSimpleIcon size={20} />
        </IconButton>
        <IconButton aria-label={`${name} löschen`} onClick={() => setConfirming(true)}>
          <TrashIcon size={20} />
        </IconButton>
      </Box>
      <ModuleInfo module={module} />
      <ModuleDeleteDialog
        open={confirming}
        name={name}
        onClose={() => setConfirming(false)}
        onDelete={onDelete}
      />
    </Paper>
  )
}
