import { getStroke } from 'perfect-freehand'

// Coordinates are relative to this width, so that a drawing fits every screen.
export const DRAWING_WIDTH = 1000
export const DEFAULT_DRAWING_HEIGHT = 600
export const MIN_DRAWING_HEIGHT = 200

const MIN_POINT_DISTANCE = 1.5
const ERASER_RADIUS = 10
const CONTENT_MARGIN = 4

// Only pens report how hard they press. Points of a mouse or a finger have no third value.
export type DrawingPoint = [x: number, y: number] | [x: number, y: number, pressure: number]

export interface Stroke {
  color: string
  size: number
  points: DrawingPoint[]
}

export interface DrawingBox {
  x: number
  y: number
  width: number
  height: number
}

export const PEN_COLORS = {
  Weiß: '#f5f5f7',
  Rot: '#e06161',
  Gelb: '#f2c94c',
  Grün: '#5fbf6a',
  Blau: '#4fa8e0',
  Lila: '#b84dc7',
}

export const PEN_SIZES = { Dünn: 4, Mittel: 8, Dick: 16 }

const round = (value: number, digits: number) => Number(value.toFixed(digits))

export function toDrawingPoint(event: PointerEvent, area: DOMRect): DrawingPoint {
  const scale = DRAWING_WIDTH / area.width
  const x = round((event.clientX - area.left) * scale, 1)
  const y = round((event.clientY - area.top) * scale, 1)
  return event.pointerType === 'pen' ? [x, y, round(event.pressure, 2)] : [x, y]
}

export function addPoint(points: DrawingPoint[], point: DrawingPoint) {
  const last = points.at(-1)
  if (last && Math.hypot(point[0] - last[0], point[1] - last[1]) < MIN_POINT_DISTANCE) return points
  return [...points, point]
}

export function createStrokePath({ points, size }: Stroke) {
  const outline = getStroke(points, {
    size,
    thinning: 0.6,
    smoothing: 0.5,
    streamline: 0.4,
    simulatePressure: points[0]?.length === 2,
    last: true,
  })
  if (outline.length === 0) return ''

  const middles = outline.map(([x, y], index) => {
    const [nextX, nextY] = outline[(index + 1) % outline.length]
    return `${round(x, 1)} ${round(y, 1)} ${round((x + nextX) / 2, 1)} ${round((y + nextY) / 2, 1)}`
  })
  return `M${round(outline[0][0], 1)} ${round(outline[0][1], 1)} Q${middles.join(' ')} Z`
}

function getDistanceToSegment(point: DrawingPoint, start: DrawingPoint, end: DrawingPoint) {
  const [dx, dy] = [end[0] - start[0], end[1] - start[1]]
  const lengthSquared = dx * dx + dy * dy
  const position = lengthSquared
    ? ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / lengthSquared
    : 0
  const clamped = Math.min(1, Math.max(0, position))
  return Math.hypot(point[0] - start[0] - clamped * dx, point[1] - start[1] - clamped * dy)
}

function isTouched({ points, size }: Stroke, eraser: DrawingPoint) {
  const reach = ERASER_RADIUS + size / 2
  return points.some(
    (point, index) => getDistanceToSegment(eraser, points[index - 1] ?? point, point) <= reach,
  )
}

export function findTouchedStrokes(strokes: Stroke[], from: DrawingPoint, to: DrawingPoint) {
  const steps = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / ERASER_RADIUS) || 1
  const positions = Array.from({ length: steps }, (_, index): DrawingPoint => {
    const progress = (index + 1) / steps
    return [from[0] + (to[0] - from[0]) * progress, from[1] + (to[1] - from[1]) * progress]
  })
  return strokes.filter((stroke) => positions.some((position) => isTouched(stroke, position)))
}

export const getMinHeight = (strokes: Stroke[]) =>
  strokes.reduce(
    (height, { points, size }) =>
      points.reduce((lowest, [, y]) => Math.max(lowest, Math.ceil(y + size)), height),
    MIN_DRAWING_HEIGHT,
  )

export function getContentBox(strokes: Stroke[]): DrawingBox {
  let [left, top, right, bottom] = [DRAWING_WIDTH, Infinity, 0, 0]
  for (const { points, size } of strokes) {
    const margin = size / 2 + CONTENT_MARGIN
    for (const [x, y] of points) {
      left = Math.min(left, x - margin)
      top = Math.min(top, y - margin)
      right = Math.max(right, x + margin)
      bottom = Math.max(bottom, y + margin)
    }
  }
  left = Math.max(0, left)
  top = Math.max(0, top)
  return { x: left, y: top, width: Math.min(DRAWING_WIDTH, right) - left, height: bottom - top }
}

export function parseStrokes(json: string | undefined): Stroke[] {
  try {
    const strokes: unknown = JSON.parse(json ?? '')
    return Array.isArray(strokes) ? strokes.filter(({ points }) => Array.isArray(points)) : []
  } catch {
    return []
  }
}
