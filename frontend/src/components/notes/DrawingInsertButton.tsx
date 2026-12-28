import type { Editor } from '@tiptap/react'
import { ScribbleIcon } from '@phosphor-icons/react'
import ToolButton from './ToolButton.tsx'

export default function DrawingInsertButton({ editor }: { editor: Editor }) {
  return (
    <ToolButton
      label="Zeichnung einfügen"
      onClick={() =>
        editor
          .chain()
          .focus()
          .insertContent([{ type: 'drawing' }, { type: 'paragraph' }])
          .run()
      }
    >
      <ScribbleIcon />
    </ToolButton>
  )
}
