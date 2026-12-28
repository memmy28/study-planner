import { Box, Button, Divider } from '@mui/material'
import {
  ArrowUUpLeftIcon,
  ArrowUUpRightIcon,
  EraserIcon,
  HandPointingIcon,
  TrashIcon,
} from '@phosphor-icons/react'
import { PEN_COLORS, PEN_SIZES } from './drawing.ts'
import ToolButton from './ToolButton.tsx'

export interface Pen {
  color: string
  size: number
  erasing: boolean
}

interface DrawingToolbarProps {
  pen: Pen
  drawWithFinger: boolean
  canUndo: boolean
  canRedo: boolean
  onPenChange: (pen: Pen) => void
  onDrawWithFingerChange: (drawWithFinger: boolean) => void
  onUndo: () => void
  onRedo: () => void
  onDelete: () => void
  onDone: () => void
}

const ToolDivider = () => <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

export default function DrawingToolbar({
  pen,
  drawWithFinger,
  canUndo,
  canRedo,
  onPenChange,
  onDrawWithFingerChange,
  onUndo,
  onRedo,
  onDelete,
  onDone,
}: DrawingToolbarProps) {
  return (
    <Box
      role="toolbar"
      aria-label="Zeichnen"
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 0.25,
        px: 1,
        py: 0.5,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      {Object.entries(PEN_COLORS).map(([name, color]) => (
        <ToolButton
          key={name}
          label={name}
          active={!pen.erasing && pen.color === color}
          onClick={() => onPenChange({ ...pen, color, erasing: false })}
        >
          <Box sx={{ width: 18, height: 18, borderRadius: '50%', bgcolor: color }} />
        </ToolButton>
      ))}
      <ToolDivider />
      {Object.entries(PEN_SIZES).map(([name, size]) => (
        <ToolButton
          key={name}
          label={name}
          active={!pen.erasing && pen.size === size}
          onClick={() => onPenChange({ ...pen, size, erasing: false })}
        >
          <Box sx={{ display: 'grid', placeItems: 'center', width: 18, height: 18 }}>
            <Box
              sx={{
                width: 4 + size * 0.75,
                height: 4 + size * 0.75,
                borderRadius: '50%',
                bgcolor: 'currentColor',
              }}
            />
          </Box>
        </ToolButton>
      ))}
      <ToolButton
        label="Radierer"
        active={pen.erasing}
        onClick={() => onPenChange({ ...pen, erasing: !pen.erasing })}
      >
        <EraserIcon size={20} />
      </ToolButton>
      <ToolDivider />
      <ToolButton
        label="Mit Finger zeichnen"
        active={drawWithFinger}
        onClick={() => onDrawWithFingerChange(!drawWithFinger)}
      >
        <HandPointingIcon size={20} />
      </ToolButton>
      <ToolDivider />
      <ToolButton label="Rückgängig" disabled={!canUndo} onClick={onUndo}>
        <ArrowUUpLeftIcon size={20} />
      </ToolButton>
      <ToolButton label="Wiederholen" disabled={!canRedo} onClick={onRedo}>
        <ArrowUUpRightIcon size={20} />
      </ToolButton>
      <Box sx={{ display: 'flex', alignItems: 'center', ml: 'auto' }}>
        <ToolButton label="Zeichnung löschen" onClick={onDelete}>
          <TrashIcon size={20} />
        </ToolButton>
        <Button size="small" onClick={onDone}>
          Fertig
        </Button>
      </Box>
    </Box>
  )
}
