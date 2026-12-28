import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { ButtonBase } from '@mui/material'
import { DotsSixIcon } from '@phosphor-icons/react'
import { DRAWING_WIDTH } from './drawing.ts'

const KEYBOARD_STEP = 50

interface DrawingResizeHandleProps {
  height: number
  onResize: (height: number) => void
  onResizeEnd: (height: number) => void
}

export default function DrawingResizeHandle({
  height,
  onResize,
  onResizeEnd,
}: DrawingResizeHandleProps) {
  const start = useRef<{ y: number; height: number } | null>(null)

  function getHeight(event: PointerEvent<HTMLElement>) {
    if (!start.current) return height
    const scale = DRAWING_WIDTH / event.currentTarget.clientWidth
    return Math.round(start.current.height + (event.clientY - start.current.y) * scale)
  }

  function handleEnd(event: PointerEvent<HTMLElement>) {
    if (!start.current) return
    onResizeEnd(getHeight(event))
    start.current = null
  }

  function handleKeyDown(event: KeyboardEvent) {
    const direction = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!direction) return
    event.preventDefault()
    onResizeEnd(height + direction * KEYBOARD_STEP)
  }

  return (
    <ButtonBase
      disableRipple
      aria-label="Höhe der Zeichenfläche ändern"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        start.current = { y: event.clientY, height }
      }}
      onPointerMove={(event) => start.current && onResize(getHeight(event))}
      onPointerUp={handleEnd}
      onPointerCancel={handleEnd}
      onKeyDown={handleKeyDown}
      sx={{
        width: '100%',
        height: 22,
        color: 'text.secondary',
        cursor: 'ns-resize',
        touchAction: 'none',
        borderTop: 1,
        borderColor: 'divider',
        '&:hover, &.Mui-focusVisible': { color: 'primary.main', bgcolor: 'action.hover' },
      }}
    >
      <DotsSixIcon size={20} />
    </ButtonBase>
  )
}
