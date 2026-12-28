import { useState } from 'react'
import { Box } from '@mui/material'
import StarIcon from './StarIcon.tsx'
import { createSmallStarStyles, smallStars } from './smallStars.ts'

const SCALE = 1.7

export default function HeadingStars() {
  const [styles] = useState(() => createSmallStarStyles(36, 5))

  return (
    <Box
      component="span"
      aria-hidden
      sx={{
        position: 'relative',
        display: 'block',
        flexShrink: 0,
        width: 66,
        height: 43,
        color: 'primary.main',
      }}
    >
      {smallStars.map(({ size, top, left }, index) => (
        <Box
          key={left}
          component="span"
          style={styles[index]}
          sx={{
            position: 'absolute',
            top: (top + 10) * SCALE,
            left: left * SCALE,
            display: 'flex',
          }}
        >
          <StarIcon size={size * SCALE} />
        </Box>
      ))}
    </Box>
  )
}
