import { FileIcon, FilePdfIcon, ImageIcon } from '@phosphor-icons/react'
import type { NoteFile } from '../../types.ts'

const ICONS = { image: ImageIcon, pdf: FilePdfIcon, other: FileIcon }

export default function FileKindIcon({ kind }: Pick<NoteFile, 'kind'>) {
  const Icon = ICONS[kind]
  return <Icon size={20} style={{ flexShrink: 0 }} />
}
