import { Box, Checkbox, Chip, List, ListItem, Typography } from '@mui/material'
import { getModuleColors } from '../color.ts'
import { formatGradingPart, formatGradingPartKind } from '../format.ts'
import type { GradingPartEntry } from '../gradingParts.ts'

interface GradingPartListProps {
  entries: GradingPartEntry[]
  onToggle: (entry: GradingPartEntry) => void
}

export default function GradingPartList({ entries, onToggle }: GradingPartListProps) {
  if (entries.length === 0) {
    return (
      <Typography sx={{ color: 'text.secondary' }}>
        In diesem Semester stehen noch keine Leistungsnachweise an.
      </Typography>
    )
  }

  return (
    <List disablePadding>
      {entries.map((entry) => {
        const text = `${entry.module.name}: ${formatGradingPart(entry)}`
        return (
          <ListItem key={entry.id} disableGutters sx={{ py: 0.25, alignItems: 'flex-start' }}>
            <Checkbox
              edge="start"
              size="small"
              checked={entry.done}
              onChange={() => onToggle(entry)}
              slotProps={{ input: { 'aria-label': `${text} erledigt` } }}
            />
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                columnGap: 1,
                rowGap: 0.5,
                pt: 0.75,
                minWidth: 0,
                opacity: entry.done ? 0.5 : 1,
              }}
            >
              <Typography
                sx={{
                  overflowWrap: 'anywhere',
                  textDecoration: entry.done ? 'line-through' : 'none',
                }}
              >
                {text}
              </Typography>
              <Chip
                size="small"
                label={formatGradingPartKind(entry)}
                sx={
                  entry.done
                    ? { textDecoration: 'line-through' }
                    : getModuleColors(entry.module.color)
                }
              />
            </Box>
          </ListItem>
        )
      })}
    </List>
  )
}
