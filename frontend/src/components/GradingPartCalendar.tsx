import { useState } from 'react'
import { Box, ButtonBase, IconButton, Paper, Tooltip, Typography } from '@mui/material'
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { getModuleColors } from '../color.ts'
import { formatGradingPart, formatGradingPartKind, toIsoDate } from '../format.ts'
import type { GradingPartEntry } from '../gradingParts.ts'
import { GRADING_PART_KIND_LABELS } from '../labels.ts'

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

function getInitialMonth(entries: GradingPartEntry[]) {
  const today = toIsoDate(new Date())
  const next = entries.find(({ date, done }) => date && !done && date >= today)
  const date = next?.date ? new Date(`${next.date}T00:00`) : new Date()
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function getCells(month: Date) {
  const leadingBlanks = (month.getDay() + 6) % 7
  const dayCount = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  return [
    ...Array<null>(leadingBlanks).fill(null),
    ...Array.from(
      { length: dayCount },
      (_, index) => new Date(month.getFullYear(), month.getMonth(), index + 1),
    ),
  ]
}

export default function GradingPartCalendar({ entries }: { entries: GradingPartEntry[] }) {
  const [month, setMonth] = useState(() => getInitialMonth(entries))
  const [today] = useState(() => toIsoDate(new Date()))

  const changeMonth = (offset: number) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + offset, 1))

  return (
    <Paper sx={{ p: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <IconButton size="small" aria-label="Vorheriger Monat" onClick={() => changeMonth(-1)}>
          <CaretLeftIcon />
        </IconButton>
        <Typography aria-live="polite" sx={{ fontWeight: 600 }}>
          {month.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}
        </Typography>
        <IconButton size="small" aria-label="Nächster Monat" onClick={() => changeMonth(1)}>
          <CaretRightIcon />
        </IconButton>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 0.5 }}>
        {WEEKDAYS.map((weekday) => (
          <Typography
            key={weekday}
            variant="caption"
            sx={{ textAlign: 'center', color: 'text.secondary' }}
          >
            {weekday}
          </Typography>
        ))}
        {getCells(month).map((day, index) => {
          if (!day) return <Box key={`blank-${index}`} />
          const date = toIsoDate(day)
          return (
            <Box
              key={date}
              sx={{
                minHeight: 52,
                p: 0.25,
                borderRadius: 1,
                border: 1,
                borderColor: date === today ? 'primary.main' : 'divider',
              }}
            >
              <Typography
                variant="caption"
                component="div"
                sx={{ textAlign: 'center', lineHeight: 1.5 }}
              >
                {day.getDate()}
              </Typography>
              {entries
                .filter((entry) => entry.date === date)
                .map((entry) => (
                  <Tooltip
                    key={entry.id}
                    enterTouchDelay={0}
                    title={
                      <>
                        <strong>{entry.module.name}</strong>
                        <br />
                        {formatGradingPartKind(entry)}
                        <br />
                        {formatGradingPart(entry)}
                      </>
                    }
                  >
                    <ButtonBase
                      aria-label={`${entry.module.name}, ${formatGradingPartKind(entry)}, ${formatGradingPart(entry)}`}
                      sx={{
                        ...getModuleColors(entry.module.color),
                        display: 'block',
                        width: '100%',
                        px: 0.25,
                        mb: 0.25,
                        borderRadius: 0.5,
                        fontSize: 10,
                        lineHeight: '14px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        opacity: entry.done ? 0.5 : 1,
                        textDecoration: entry.done ? 'line-through' : 'none',
                      }}
                    >
                      <Box component="span" sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {GRADING_PART_KIND_LABELS[entry.kind]}
                      </Box>
                      {entry.startTime}
                    </ButtonBase>
                  </Tooltip>
                ))}
            </Box>
          )
        })}
      </Box>
    </Paper>
  )
}
