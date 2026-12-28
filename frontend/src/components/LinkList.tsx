import { useState } from 'react'
import {
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
} from '@mui/material'
import { LinkSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import type { Link } from '../types.ts'
import DeleteDialog from './DeleteDialog.tsx'
import EmptyState from './EmptyState.tsx'

interface LinkListProps {
  links: Link[]
  onDelete: (link: Link) => void
}

export default function LinkList({ links, onDelete }: LinkListProps) {
  const [selected, setSelected] = useState<Link | null>(null)
  const [confirming, setConfirming] = useState(false)

  return (
    <Paper sx={{ overflow: 'hidden' }}>
      {links.length === 0 && (
        <EmptyState icon={LinkSimpleIcon}>Hier gibt es noch keine Links.</EmptyState>
      )}
      <List
        disablePadding
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' },
        }}
      >
        {links.map((link) => (
          <ListItem
            key={link.id}
            disablePadding
            sx={{
              // Moves the top border of the first row out of the visible area.
              mt: '-1px',
              borderTop: 1,
              borderColor: 'divider',
              '&:nth-of-type(odd)': { borderRight: { lg: 1 }, borderRightColor: { lg: 'divider' } },
            }}
            secondaryAction={
              <IconButton
                edge="end"
                aria-label={`${link.title} löschen`}
                onClick={() => {
                  setSelected(link)
                  setConfirming(true)
                }}
              >
                <TrashIcon size={20} />
              </IconButton>
            }
          >
            <ListItemButton
              component="a"
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ minHeight: 58, height: '100%' }}
            >
              <ListItemIcon sx={{ minWidth: 44, color: 'primary.main' }}>
                <LinkSimpleIcon size={20} />
              </ListItemIcon>
              <ListItemText
                primary={link.title}
                secondary={new URL(link.url).host}
                sx={{ overflowWrap: 'anywhere' }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      {selected && (
        <DeleteDialog
          open={confirming}
          name={selected.title}
          onClose={() => setConfirming(false)}
          onDelete={() => onDelete(selected)}
        >
          Der Link wird dauerhaft gelöscht. Das kannst du nicht rückgängig machen.
        </DeleteDialog>
      )}
    </Paper>
  )
}
