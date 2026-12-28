import { memo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Box } from '@mui/material'
import {
  addPoint,
  createStrokePath,
  DRAWING_WIDTH,
  findTouchedStrokes,
  toDrawingPoint,
  type DrawingBox,
  type DrawingPoint,
  type Stroke,
} from './drawing.ts'
import type { Pen } from './DrawingToolbar.tsx'

const PEN_ERASER_BUTTON = 32

type Action =
  | { type: 'draw'; stroke: Stroke }
  | { type: 'erase'; position: DrawingPoint; erased: Stroke[] }
  | { type: 'scroll'; container: Element; y: number }

interface DrawingAreaProps {
  strokes: Stroke[]
  box: DrawingBox
  editable: boolean
  pen: Pen
  drawWithFinger: boolean
  onDraw?: (stroke: Stroke) => void
  onErase?: (strokes: Stroke[]) => void
}

const StrokePath = memo(function StrokePath({ stroke }: { stroke: Stroke }) {
  return <path d={createStrokePath(stroke)} fill={stroke.color} />
})

function findScrollContainer(element: Element): Element {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    const scrolls = /auto|scroll/.test(getComputedStyle(parent).overflowY)
    if (scrolls && parent.scrollHeight > parent.clientHeight) return parent
  }
  return document.scrollingElement ?? document.documentElement
}

export default function DrawingArea({
  strokes,
  box,
  editable,
  pen,
  drawWithFinger,
  onDraw,
  onErase,
}: DrawingAreaProps) {
  const active = useRef<{ pointerId: number; action: Action } | null>(null)
  const [newStroke, setNewStroke] = useState<Stroke | null>(null)
  const [erased, setErased] = useState<Stroke[]>([])

  function show(action: Action | null) {
    setNewStroke(action?.type === 'draw' ? action.stroke : null)
    setErased(action?.type === 'erase' ? action.erased : [])
  }

  function startAction(event: ReactPointerEvent<SVGSVGElement>): Action {
    if (event.pointerType === 'touch' && !drawWithFinger) {
      const container = findScrollContainer(event.currentTarget)
      return { type: 'scroll', container, y: event.clientY }
    }
    const point = toDrawingPoint(event.nativeEvent, event.currentTarget.getBoundingClientRect())
    if (pen.erasing || event.buttons & PEN_ERASER_BUTTON) {
      return { type: 'erase', position: point, erased: findTouchedStrokes(strokes, point, point) }
    }
    return { type: 'draw', stroke: { color: pen.color, size: pen.size, points: [point] } }
  }

  function continueAction(action: Action, event: ReactPointerEvent<SVGSVGElement>): Action {
    if (action.type === 'scroll') {
      action.container.scrollTop += action.y - event.clientY
      return { ...action, y: event.clientY }
    }
    const area = event.currentTarget.getBoundingClientRect()
    const coalesced = event.nativeEvent.getCoalescedEvents?.() ?? []
    const points = (coalesced.length > 0 ? coalesced : [event.nativeEvent]).map((item) =>
      toDrawingPoint(item, area),
    )
    if (action.type === 'draw') {
      return {
        ...action,
        stroke: { ...action.stroke, points: points.reduce(addPoint, action.stroke.points) },
      }
    }
    return points.reduce((current, position) => {
      const remaining = strokes.filter((stroke) => !current.erased.includes(stroke))
      const touched = findTouchedStrokes(remaining, current.position, position)
      return { ...current, position, erased: [...current.erased, ...touched] }
    }, action)
  }

  function handlePointerDown(event: ReactPointerEvent<SVGSVGElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    // The hand often touches the screen before the pen does.
    const penReplacesHand = event.pointerType === 'pen' && active.current !== null
    if (active.current && !penReplacesHand) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const action = startAction(event)
    active.current = { pointerId: event.pointerId, action }
    show(action)
  }

  function handlePointerMove(event: ReactPointerEvent<SVGSVGElement>) {
    if (active.current?.pointerId !== event.pointerId) return
    const action = continueAction(active.current.action, event)
    active.current.action = action
    if (action.type !== 'scroll') show(action)
  }

  function handlePointerEnd(event: ReactPointerEvent<SVGSVGElement>) {
    if (active.current?.pointerId !== event.pointerId) return
    const { action } = active.current
    active.current = null
    if (action.type === 'draw') onDraw?.(action.stroke)
    if (action.type === 'erase' && action.erased.length > 0) onErase?.(action.erased)
    show(null)
  }

  return (
    <Box
      component="svg"
      role="img"
      aria-label="Zeichnung"
      viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
      {...(editable && {
        onPointerDown: handlePointerDown,
        onPointerMove: handlePointerMove,
        onPointerUp: handlePointerEnd,
        onPointerCancel: handlePointerEnd,
      })}
      sx={{
        display: 'block',
        width: `${(box.width / DRAWING_WIDTH) * 100}%`,
        userSelect: 'none',
        // Browsers would otherwise scroll with the pen as well, so fingers scroll by hand above.
        ...(editable && { touchAction: 'none', cursor: pen.erasing ? 'cell' : 'crosshair' }),
      }}
    >
      {strokes
        .filter((stroke) => !erased.includes(stroke))
        .map((stroke, index) => (
          <StrokePath key={index} stroke={stroke} />
        ))}
      {newStroke && <StrokePath stroke={newStroke} />}
    </Box>
  )
}
