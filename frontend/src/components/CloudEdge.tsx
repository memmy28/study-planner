import { Box } from '@mui/material'
import { CLOUD_EDGE_WIDTH, SIDEBAR_WIDTH } from '../layout.ts'

const MAX_SCREEN_HEIGHT = 4500

const puffs = [
  { height: 58, depth: 22, end: 5 },
  { height: 84, depth: 27, end: 9 },
  { height: 38, depth: 14, end: 3 },
  { height: 66, depth: 25, end: 7 },
  { height: 104, depth: 25, end: 4 },
  { height: 46, depth: 20, end: 10 },
  { height: 32, depth: 12, end: 2 },
  { height: 76, depth: 28, end: 6 },
  { height: 52, depth: 17, end: 3 },
  { height: 94, depth: 27, end: 8 },
  { height: 42, depth: 19, end: 5 },
  { height: 62, depth: 24, end: 2 },
  { height: 36, depth: 13, end: 7 },
  { height: 88, depth: 25, end: 4 },
]

function createCloudPath() {
  let path = 'M-5 -20 H4'
  let y = -20
  for (let i = 0; y < MAX_SCREEN_HEIGHT; i++) {
    const { height, depth, end } = puffs[i % puffs.length]
    y += height
    path += ` A${depth} ${height / 2} 0 0 1 ${end} ${y}`
  }
  return `${path} H-5 Z`
}

const cloudPath = createCloudPath()

export default function CloudEdge() {
  return (
    <Box
      component="svg"
      aria-hidden
      sx={(theme) => ({
        position: 'absolute',
        top: 0,
        left: SIDEBAR_WIDTH - 1,
        width: CLOUD_EDGE_WIDTH,
        height: '100%',
        fill: theme.vars.palette.sidebar,
        stroke: theme.vars.palette.divider,
        strokeWidth: 1.5,
        strokeLinejoin: 'round',
      })}
    >
      <path d={cloudPath} />
    </Box>
  )
}
