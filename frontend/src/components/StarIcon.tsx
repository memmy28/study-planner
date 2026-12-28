import type { SVGProps } from 'react'

const CENTER = { x: 128, y: 134 }
const OUTER_RADIUS = 122
const INNER_RADIUS = 47

const points = Array.from({ length: 10 }, (_, index) => {
  const radius = index % 2 === 0 ? OUTER_RADIUS : INNER_RADIUS
  const angle = (index * Math.PI) / 5
  const x = CENTER.x + radius * Math.sin(angle)
  const y = CENTER.y - radius * Math.cos(angle)
  return `${x.toFixed(1)},${y.toFixed(1)}`
}).join(' ')

interface StarIconProps extends SVGProps<SVGSVGElement> {
  size: number | string
  outlined?: boolean
}

export default function StarIcon({ size, outlined = false, ...props }: StarIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="currentColor" {...props}>
      <polygon
        points={points}
        {...(outlined && {
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 16,
          strokeLinejoin: 'round',
        })}
      />
    </svg>
  )
}
