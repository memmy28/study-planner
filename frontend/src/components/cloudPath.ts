export const CLOUD_PADDING = { top: 38, right: 20, bottom: 16, left: 24 }

const CORNER_RADII = { topLeft: 44, topRight: 40, bottomRight: 54, bottomLeft: 34 }
const SIDE_PUFF_LENGTH = 52

const topPuffs = [
  { weight: 0.9, depth: 15, notch: 1 },
  { weight: 2.7, depth: 35, notch: 1 },
  { weight: 1.5, depth: 22, notch: 7 },
  { weight: 0.7, depth: 9, notch: 9 },
  { weight: 1.2, depth: 16, notch: 4 },
]
const rightPuffs = [
  { weight: 1.7, depth: 17, notch: 1 },
  { weight: 0.8, depth: 11, notch: 6 },
  { weight: 1.3, depth: 14, notch: 2 },
  { weight: 0.6, depth: 8, notch: 5 },
]
const bottomPuffs = [
  { weight: 0.6, depth: 8, notch: 4 },
  { weight: 2.2, depth: 14, notch: 0 },
  { weight: 1, depth: 11, notch: 3 },
  { weight: 1.7, depth: 13, notch: 1 },
]
const leftPuffs = [
  { weight: 0.7, depth: 9, notch: 6 },
  { weight: 1.6, depth: 18, notch: 1 },
  { weight: 1, depth: 13, notch: 4 },
  { weight: 2, depth: 16, notch: 0 },
  { weight: 0.7, depth: 10, notch: 2 },
]

type Puff = (typeof topPuffs)[number]

function repeatPuffs(puffs: Puff[], length: number) {
  const count = Math.max(2, Math.round(length / SIDE_PUFF_LENGTH))
  return Array.from({ length: count }, (_, i) => puffs[i % puffs.length])
}

function createOutline(width: number, height: number) {
  const { top, right, bottom, left } = CLOUD_PADDING
  const innerWidth = width - left - right
  const innerHeight = height - top - bottom
  const { topLeft, topRight, bottomRight, bottomLeft } = CORNER_RADII
  const scale = Math.min(1, innerHeight / Math.max(topLeft + bottomLeft, topRight + bottomRight))
  const [tl, tr, br, bl] = [topLeft, topRight, bottomRight, bottomLeft].map((r) => r * scale)

  const sides = [
    { straight: innerWidth - tl - tr, radius: tr, x: width - right - tr, y: top + tr },
    { straight: innerHeight - tr - br, radius: br, x: width - right - br, y: height - bottom - br },
    { straight: innerWidth - br - bl, radius: bl, x: left + bl, y: height - bottom - bl },
    { straight: innerHeight - bl - tl, radius: tl, x: left + tl, y: top + tl },
  ].map((side, index) => ({
    ...side,
    angle: (index * Math.PI) / 2,
    corner: (side.radius * Math.PI) / 2,
  }))

  function getPoint(sideIndex: number, position: number, notch: number) {
    const { straight, radius, x, y, angle } = sides[sideIndex]
    const beforeCorner = Math.max(0, straight - position)
    const pointAngle = angle + Math.max(0, position - straight) / radius
    return {
      x: x + (radius - notch) * Math.sin(pointAngle) - beforeCorner * Math.cos(angle),
      y: y - (radius - notch) * Math.cos(pointAngle) - beforeCorner * Math.sin(angle),
    }
  }

  return { sides, getPoint }
}

export function createCloudPath(width: number, height: number) {
  if (height <= CLOUD_PADDING.top + CLOUD_PADDING.bottom) return ''

  const { sides, getPoint } = createOutline(width, height)
  const points = [topPuffs, rightPuffs, bottomPuffs, leftPuffs].flatMap((puffs, index) => {
    const previousIndex = (index + 3) % 4
    const previous = sides[previousIndex]
    // Each side reaches from the middle of one corner to the middle of the next.
    const length = previous.corner / 2 + sides[index].straight + sides[index].corner / 2
    const sidePuffs = index % 2 === 0 ? puffs : repeatPuffs(puffs, length)
    const totalWeight = sidePuffs.reduce((sum, { weight }) => sum + weight, 0)
    let position = -previous.corner / 2
    return sidePuffs.map(({ weight, depth, notch }) => {
      position += (weight / totalWeight) * length
      const point =
        position < 0
          ? getPoint(previousIndex, previous.straight + previous.corner + position, notch)
          : getPoint(index, position, notch)
      return { ...point, depth }
    })
  })

  let previous = points[points.length - 1]
  let path = `M${previous.x} ${previous.y}`
  for (const point of points) {
    const halfChord = Math.hypot(point.x - previous.x, point.y - previous.y) / 2
    const radius = (halfChord ** 2 + point.depth ** 2) / (2 * point.depth)
    path += ` A${radius} ${radius} 0 ${point.depth > halfChord ? 1 : 0} 1 ${point.x} ${point.y}`
    previous = point
  }
  return `${path} Z`
}
