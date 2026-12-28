import { Box, Typography, type SxProps } from '@mui/material'
import HeadingStars from './HeadingStars.tsx'

interface PageHeadingProps {
  title: string
  starColor?: string
  sx?: SxProps
}

export default function PageHeading({ title, starColor, sx }: PageHeadingProps) {
  return (
    <Box sx={sx}>
      <Typography variant="h1" sx={{ overflowWrap: 'anywhere', pr: '80px' }}>
        {title}
        {/* Without a width of their own, the stars never wrap to a line without text. */}
        <Box component="span" sx={{ position: 'relative', display: 'inline-block' }}>
          <Box component="span" sx={{ position: 'absolute', left: 12, bottom: -4 }}>
            <HeadingStars key={title} color={starColor} />
          </Box>
        </Box>
      </Typography>
    </Box>
  )
}
