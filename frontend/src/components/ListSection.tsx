import type { ReactNode } from 'react'
import { Box, Button, IconButton, Paper, Stack, Typography } from '@mui/material'
import { PlusIcon, TrashIcon } from '@phosphor-icons/react'

interface ListSectionProps<T> {
  itemName: string
  items: T[]
  createItem: () => T
  onChange: (items: T[]) => void
  renderItem: (item: T, update: (changes: Partial<T>) => void) => ReactNode
}

export default function ListSection<T>({
  itemName,
  items,
  createItem,
  onChange,
  renderItem,
}: ListSectionProps<T>) {
  const update = (index: number, changes: Partial<T>) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...changes } : item)))

  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      {items.map((item, index) => {
        const title = `${itemName} ${index + 1}`
        return (
          <Paper key={index} variant="outlined" sx={{ p: 2, width: '100%' }}>
            <Box
              sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}
            >
              <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
              <IconButton
                aria-label={`${title} entfernen`}
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                <TrashIcon size={20} />
              </IconButton>
            </Box>
            <Stack spacing={2}>{renderItem(item, (changes) => update(index, changes))}</Stack>
          </Paper>
        )
      })}
      <Button startIcon={<PlusIcon />} onClick={() => onChange([...items, createItem()])}>
        {itemName} hinzufügen
      </Button>
    </Stack>
  )
}
