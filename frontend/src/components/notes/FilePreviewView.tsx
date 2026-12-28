import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import { Box, IconButton, Link, Tooltip } from '@mui/material'
import { XIcon } from '@phosphor-icons/react'
import { getFileUrl } from '../../api/notes.ts'
import type { FileReference } from './fileNodes.ts'
import FileKindIcon from './FileKindIcon.tsx'

export default function FilePreviewView({ node, selected, deleteNode }: NodeViewProps) {
  const { fileId, name } = node.attrs as FileReference
  const url = getFileUrl(fileId)

  return (
    <NodeViewWrapper>
      <Box
        sx={{
          my: 1.5,
          border: 1,
          borderColor: selected ? 'primary.main' : 'divider',
          borderRadius: 1,
          overflow: 'hidden',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.5 }}>
          <FileKindIcon kind="pdf" />
          <Link href={url} target="_blank" underline="hover" sx={{ overflowWrap: 'anywhere' }}>
            {name}
          </Link>
          <Tooltip title="Dokument aus der Notiz entfernen">
            <IconButton
              size="small"
              aria-label={`${name} aus der Notiz entfernen`}
              onClick={deleteNode}
              sx={{ ml: 'auto' }}
            >
              <XIcon size={16} />
            </IconButton>
          </Tooltip>
        </Box>
        <Box
          component="iframe"
          src={url}
          title={name}
          loading="lazy"
          sx={{ display: 'block', width: '100%', height: 480, border: 0 }}
        />
      </Box>
    </NodeViewWrapper>
  )
}
