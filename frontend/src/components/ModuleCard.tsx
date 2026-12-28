import { useState, type MouseEvent } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import { Box, Chip, IconButton, Link, Paper, Typography } from '@mui/material'
import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { getModuleAccent } from '../color.ts'
import { MODULE_STATUS_LABELS } from '../labels.ts'
import type { Module } from '../types.ts'
import ModuleDeleteDialog from './ModuleDeleteDialog.tsx'
import ModuleInfo from './ModuleInfo.tsx'

interface ModuleCardProps {
  module: Module
  onDelete: () => void
}

export default function ModuleCard({ module, onDelete }: ModuleCardProps) {
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const { id, name, color, status } = module

  function openModule(event: MouseEvent<HTMLElement>) {
    const isControl = (event.target as HTMLElement).closest('a, button')
    const isSelectingText = window.getSelection()?.toString()
    if (!isControl && !isSelectingText) navigate(`/modul/${id}`)
  }

  return (
    <>
      <Paper
        component="article"
        onClick={openModule}
        sx={{
          ...getModuleAccent(color),
          p: 2,
          borderLeft: `4px solid ${color}`,
          cursor: 'pointer',
          '&:hover': { filter: 'brightness(1.1)' },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <Typography component="h3" sx={{ fontWeight: 600, overflowWrap: 'anywhere', minWidth: 0 }}>
            <Link
              component={RouterLink}
              to={`/modul/${id}`}
              underline="none"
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
      </Paper>
      <ModuleDeleteDialog
        open={confirming}
        name={name}
        color={color}
        onClose={() => setConfirming(false)}
        onDelete={onDelete}
      />
    </>
  )
}
