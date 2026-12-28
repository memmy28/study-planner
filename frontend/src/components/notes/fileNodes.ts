import { Node, type JSONContent } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import type { NoteFile } from '../../types.ts'
import FileLinkView from './FileLinkView.tsx'
import FilePreviewView from './FilePreviewView.tsx'
import ImageRowView from './ImageRowView.tsx'

export interface FileReference {
  fileId: number
  name: string
}

export const toFileReference = ({ id, name }: NoteFile): FileReference => ({ fileId: id, name })

function parseImages(json: string | undefined): FileReference[] {
  try {
    const images: unknown = JSON.parse(json ?? '')
    return Array.isArray(images) ? images.filter(({ fileId }) => Number.isInteger(fileId)) : []
  } catch {
    return []
  }
}

const fileAttributes = () => ({
  fileId: {
    default: null,
    parseHTML: (element: HTMLElement) => Number(element.dataset.fileId),
    renderHTML: ({ fileId }: FileReference) => ({ 'data-file-id': fileId }),
  },
  name: {
    default: '',
    parseHTML: (element: HTMLElement) => element.dataset.name,
    renderHTML: ({ name }: FileReference) => ({ 'data-name': name }),
  },
})

const ImageRow = Node.create({
  name: 'imageRow',
  group: 'block',
  atom: true,
  addAttributes: () => ({
    images: {
      default: [],
      parseHTML: (element) => parseImages(element.dataset.images),
      renderHTML: ({ images }) => ({ 'data-images': JSON.stringify(images) }),
    },
  }),
  parseHTML: () => [{ tag: 'div[data-images]' }],
  renderHTML: ({ HTMLAttributes }) => ['div', HTMLAttributes],
  addNodeView: () => ReactNodeViewRenderer(ImageRowView),
})

const FilePreview = Node.create({
  name: 'filePreview',
  group: 'block',
  atom: true,
  addAttributes: fileAttributes,
  parseHTML: () => [{ tag: 'div[data-file-id]' }],
  renderHTML: ({ HTMLAttributes }) => ['div', HTMLAttributes],
  addNodeView: () => ReactNodeViewRenderer(FilePreviewView),
})

const FileLink = Node.create({
  name: 'fileLink',
  group: 'inline',
  inline: true,
  atom: true,
  addAttributes: fileAttributes,
  parseHTML: () => [{ tag: 'span[data-file-id]' }],
  renderHTML: ({ HTMLAttributes }) => ['span', HTMLAttributes],
  addNodeView: () => ReactNodeViewRenderer(FileLinkView, { as: 'span' }),
})

export const fileNodes = [ImageRow, FilePreview, FileLink]

export function createFileContent(files: NoteFile[]): JSONContent[] {
  const ofKind = (kind: NoteFile['kind']) =>
    files.filter((file) => file.kind === kind).map(toFileReference)
  const images = ofKind('image')
  const previews = [
    ...(images.length > 0 ? [{ type: 'imageRow', attrs: { images } }] : []),
    ...ofKind('pdf').map((attrs) => ({ type: 'filePreview', attrs })),
  ]

  return [
    ...ofKind('other').flatMap((attrs) => [
      { type: 'fileLink', attrs },
      { type: 'text', text: ' ' },
    ]),
    ...previews,
    // The cursor moves into this line. Otherwise typing would replace the inserted preview.
    ...(previews.length > 0 ? [{ type: 'paragraph' }] : []),
  ]
}
