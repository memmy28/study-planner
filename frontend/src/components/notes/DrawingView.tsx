import { useState } from 'react'
import { closeHistory, redoNoScroll, undoNoScroll } from '@tiptap/pm/history'
import { NodeViewWrapper, useEditorState, type NodeViewProps } from '@tiptap/react'
import { Box, IconButton, Tooltip } from '@mui/material'
import { PencilSimpleIcon } from '@phosphor-icons/react'
import {
  DRAWING_WIDTH,
  getContentBox,
  getMinHeight,
  PEN_COLORS,
  PEN_SIZES,
  type Stroke,
} from './drawing.ts'
import DrawingArea from './DrawingArea.tsx'
import DrawingResizeHandle from './DrawingResizeHandle.tsx'
import DrawingToolbar, { type Pen } from './DrawingToolbar.tsx'
import { useDrawWithFinger } from './useDrawWithFinger.ts'

export default function DrawingView({
  editor,
  node,
  selected,
  getPos,
  deleteNode,
}: NodeViewProps) {
  const strokes = node.attrs.strokes as Stroke[]
  const [editing, setEditing] = useState(strokes.length === 0)
  const [pen, setPen] = useState<Pen>({
    color: PEN_COLORS.Weiß,
    size: PEN_SIZES.Mittel,
    erasing: false,
  })
  const [resizedHeight, setResizedHeight] = useState<number | null>(null)
  const [drawWithFinger, setDrawWithFinger] = useDrawWithFinger()
  const { canUndo, canRedo, isFocused } = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      canUndo: undoNoScroll(current.state),
      canRedo: redoNoScroll(current.state),
      isFocused: current.isFocused,
    }),
  })
  const limitHeight = (height: number) => Math.max(getMinHeight(strokes), height)

  function change(attribute: 'strokes' | 'height', value: unknown) {
    const position = getPos()
    if (position === undefined) return
    // Every stroke gets its own undo step, even when they follow each other quickly.
    editor.view.dispatch(
      closeHistory(editor.state.tr).setNodeAttribute(position, attribute, value),
    )
  }

  const areaProps = { strokes, pen, drawWithFinger }

  if (!editing && strokes.length > 0) {
    const box = getContentBox(strokes)
    return (
      <NodeViewWrapper>
        <Box
          sx={{
            position: 'relative',
            my: 1.5,
            minHeight: 32,
            borderRadius: 1,
            outline: selected && isFocused ? '2px solid' : 'none',
            outlineColor: 'primary.main',
            '& .edit-drawing': { opacity: 0, transition: 'opacity 0.15s' },
            '&:hover .edit-drawing, & .edit-drawing:focus-visible': { opacity: 1 },
            '@media (hover: none)': { '& .edit-drawing': { opacity: 1 } },
          }}
        >
          <DrawingArea {...areaProps} box={box} editable={false} />
          <Tooltip title="Zeichnung bearbeiten">
            <IconButton
              className="edit-drawing"
              size="small"
              aria-label="Zeichnung bearbeiten"
              onClick={() => setEditing(true)}
              sx={{
                position: 'absolute',
                top: 0,
                left: `min(${((box.width / DRAWING_WIDTH) * 100).toFixed(1)}% + 4px, 100% - 32px)`,
                bgcolor: 'background.default',
                '&:hover': { bgcolor: 'background.default', color: 'primary.main' },
              }}
            >
              <PencilSimpleIcon size={18} />
            </IconButton>
          </Tooltip>
        </Box>
      </NodeViewWrapper>
    )
  }

  const height = resizedHeight ?? node.attrs.height

  return (
    <NodeViewWrapper>
      <Box
        onMouseDown={(event) => event.preventDefault()}
        sx={{
          my: 1.5,
          border: 1,
          borderColor: 'primary.main',
          borderRadius: 1,
          overflow: 'hidden',
        }}
      >
        <DrawingToolbar
          pen={pen}
          drawWithFinger={drawWithFinger}
          canUndo={canUndo}
          canRedo={canRedo}
          onPenChange={setPen}
          onDrawWithFingerChange={setDrawWithFinger}
          onUndo={() => undoNoScroll(editor.state, editor.view.dispatch)}
          onRedo={() => redoNoScroll(editor.state, editor.view.dispatch)}
          onDelete={deleteNode}
          onDone={() => (strokes.length === 0 ? deleteNode() : setEditing(false))}
        />
        <DrawingArea
          {...areaProps}
          box={{ x: 0, y: 0, width: DRAWING_WIDTH, height }}
          editable
          onDraw={(stroke) => change('strokes', [...strokes, stroke])}
          onErase={(erased) =>
            change(
              'strokes',
              strokes.filter((stroke) => !erased.includes(stroke)),
            )
          }
        />
        <DrawingResizeHandle
          height={height}
          onResize={(newHeight) => setResizedHeight(limitHeight(newHeight))}
          onResizeEnd={(newHeight) => {
            change('height', limitHeight(newHeight))
            setResizedHeight(null)
          }}
        />
      </Box>
    </NodeViewWrapper>
  )
}
