import { Node } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { DEFAULT_DRAWING_HEIGHT, parseStrokes } from './drawing.ts'
import DrawingView from './DrawingView.tsx'

export const Drawing = Node.create({
  name: 'drawing',
  group: 'block',
  atom: true,
  addAttributes: () => ({
    strokes: {
      default: [],
      parseHTML: (element) => parseStrokes(element.dataset.strokes),
      renderHTML: ({ strokes }) => ({ 'data-strokes': JSON.stringify(strokes) }),
    },
    height: {
      default: DEFAULT_DRAWING_HEIGHT,
      parseHTML: (element) => Number(element.dataset.height) || DEFAULT_DRAWING_HEIGHT,
      renderHTML: ({ height }) => ({ 'data-height': height }),
    },
  }),
  parseHTML: () => [{ tag: 'div[data-strokes]' }],
  renderHTML: ({ HTMLAttributes }) => ['div', HTMLAttributes],
  // The text editor would otherwise select the drawing or move its cursor while someone draws.
  addNodeView: () => ReactNodeViewRenderer(DrawingView, { stopEvent: () => true }),
})
