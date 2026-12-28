import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import { Link } from '@mui/material'
import { getFileUrl } from '../../api/notes.ts'
import type { FileReference } from './fileNodes.ts'
import FileKindIcon from './FileKindIcon.tsx'

export default function FileLinkView({ node, selected }: NodeViewProps) {
  const { fileId, name } = node.attrs as FileReference

  return (
    <NodeViewWrapper as="span">
      <Link
        href={getFileUrl(fileId)}
        target="_blank"
        underline="none"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.5,
          px: 0.75,
          borderRadius: 1,
          bgcolor: 'action.selected',
          verticalAlign: 'bottom',
          overflowWrap: 'anywhere',
          outline: selected ? '2px solid' : 'none',
        }}
      >
        <FileKindIcon kind="other" />
        {name}
      </Link>
    </NodeViewWrapper>
  )
}
