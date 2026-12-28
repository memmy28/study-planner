import { useEffect, useRef, useState, type HTMLAttributes, type Ref } from 'react'
import { Box, useForkRef } from '@mui/material'
import { createCloudPath } from './cloudPath.ts'

const outlineSx = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  overflow: 'visible',
  pointerEvents: 'none',
} as const

interface CloudMenuSurfaceProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>
}

export default function CloudMenuSurface({ ref, children, ...props }: CloudMenuSurfaceProps) {
  const surface = useRef<HTMLDivElement>(null)
  const forkedRef = useForkRef(ref, surface)
  const [path, setPath] = useState('')

  useEffect(() => {
    const element = surface.current
    if (!element) return
    const observer = new ResizeObserver(() =>
      setPath(createCloudPath(element.offsetWidth, element.offsetHeight)),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div {...props} ref={forkedRef}>
      <Box
        component="svg"
        aria-hidden
        sx={(theme) => ({
          ...outlineSx,
          fill: theme.vars.palette.sidebar,
          filter: 'drop-shadow(0 6px 10px rgb(0 0 0 / 0.35))',
        })}
      >
        <path d={path} />
      </Box>
      <Box
        style={{ clipPath: `path("${path}")` }}
        sx={{ position: 'relative', display: 'flex', flexDirection: 'column', minHeight: 0 }}
      >
        {children}
      </Box>
      <Box
        component="svg"
        aria-hidden
        sx={(theme) => ({
          ...outlineSx,
          fill: 'none',
          stroke: theme.vars.palette.divider,
          strokeWidth: 1.5,
          strokeLinejoin: 'round',
        })}
      >
        <path d={path} />
      </Box>
    </div>
  )
}
