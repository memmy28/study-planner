import { Link } from 'react-router'
import { Box, ButtonBase, Paper, Typography } from '@mui/material'
import { getModuleColors } from '../color.ts'
import { DAY_LABELS, INTERVAL_LABELS } from '../labels.ts'
import type { Day, Lecture, Module } from '../types.ts'

const LINE_HEIGHT = 16
const CARD_PADDING = 6
const CARD_GAP = 2
const NAME_CHARS_PER_LINE = 15
const NAME_CHARS_PER_LANE_LINE = 10
const MIN_DAY_WIDTH = 130
const MIN_LANE_WIDTH = 100
const MIN_PIXELS_PER_MINUTE = 0.75
const MAX_PIXELS_PER_MINUTE = 2
const DEFAULT_START_HOUR = 8
const DEFAULT_END_HOUR = 14

type Entry = Lecture & { module: Module; start: number; end: number }
type PlacedEntry = Entry & { lane: number; laneCount: number }

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

const formatHour = (hour: number) => `${String(hour).padStart(2, '0')}:00`

const getLines = ({ module, startTime, endTime, room, interval }: Entry) =>
  [
    module.name,
    `${startTime}–${endTime}`,
    room,
    interval !== 'weekly' && INTERVAL_LABELS[interval],
  ].filter((line) => typeof line === 'string' && line !== '') as string[]

function getNeededHeight(entry: PlacedEntry) {
  const charsPerLine = entry.laneCount > 1 ? NAME_CHARS_PER_LANE_LINE : NAME_CHARS_PER_LINE
  const nameLines = Math.ceil(entry.module.name.length / charsPerLine)
  return (getLines(entry).length - 1 + nameLines) * LINE_HEIGHT + 2 * CARD_PADDING + CARD_GAP
}

// Lectures that overlap are placed next to each other in lanes.
function placeEntries(entries: Entry[]): PlacedEntry[] {
  const placed: PlacedEntry[] = []
  let group: PlacedEntry[] = []
  let laneEnds: number[] = []

  const closeGroup = () => {
    placed.push(...group.map((entry) => ({ ...entry, laneCount: laneEnds.length })))
    group = []
    laneEnds = []
  }

  for (const entry of entries.toSorted((a, b) => a.start - b.start)) {
    if (laneEnds.every((end) => end <= entry.start)) closeGroup()
    const freeLane = laneEnds.findIndex((end) => end <= entry.start)
    const lane = freeLane === -1 ? laneEnds.length : freeLane
    laneEnds[lane] = entry.end
    group.push({ ...entry, lane, laneCount: 1 })
  }
  closeGroup()
  return placed
}

export default function Timetable({ modules }: { modules: Module[] }) {
  const entries: Entry[] = modules.flatMap((module) =>
    module.lectures.map((lecture) => ({
      ...lecture,
      module,
      start: toMinutes(lecture.startTime),
      end: toMinutes(lecture.endTime),
    })),
  )
  if (entries.length === 0) {
    return (
      <Typography sx={{ color: 'text.secondary' }}>
        In diesem Semester sind noch keine Vorlesungen eingetragen.
      </Typography>
    )
  }

  const days = (Object.keys(DAY_LABELS) as Day[])
    .map((day) => ({ day, dayEntries: placeEntries(entries.filter((entry) => entry.day === day)) }))
    .filter(({ day, dayEntries }) => !['sa', 'so'].includes(day) || dayEntries.length > 0)
  const dayColumns = days.map(({ dayEntries }) => {
    const laneCount = Math.max(1, ...dayEntries.map((entry) => entry.laneCount))
    return `minmax(${Math.max(MIN_DAY_WIDTH, laneCount * MIN_LANE_WIDTH)}px, 1fr)`
  })
  const startHour = Math.min(
    DEFAULT_START_HOUR,
    ...entries.map(({ start }) => Math.floor(start / 60)),
  )
  const endHour = Math.max(DEFAULT_END_HOUR, ...entries.map(({ end }) => Math.ceil(end / 60)))
  const hours = Array.from({ length: endHour - startHour + 1 }, (_, index) => startHour + index)
  const pixelsPerMinute = Math.min(
    MAX_PIXELS_PER_MINUTE,
    Math.max(
      MIN_PIXELS_PER_MINUTE,
      ...days.flatMap(({ dayEntries }) =>
        dayEntries.map((entry) => getNeededHeight(entry) / (entry.end - entry.start)),
      ),
    ),
  )
  const getTop = (minutes: number) => (minutes - startHour * 60) * pixelsPerMinute
  const height = getTop(endHour * 60)

  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `auto ${dayColumns.join(' ')}`,
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            position: 'sticky',
            left: 0,
            zIndex: 1,
            py: 1,
            pr: 0.5,
            bgcolor: 'background.default',
            color: 'text.secondary',
          }}
        >
          <Typography sx={{ textAlign: 'right', mb: 1 }}>Uhr</Typography>
          <Box sx={{ position: 'relative', height, width: 36 }}>
            {hours.map((hour) => (
              <Box
                key={hour}
                component="time"
                sx={{
                  position: 'absolute',
                  top: getTop(hour * 60),
                  right: 0,
                  transform: 'translateY(-50%)',
                  fontSize: 12,
                  lineHeight: `${LINE_HEIGHT}px`,
                }}
              >
                {formatHour(hour)}
              </Box>
            ))}
          </Box>
        </Box>
        {days.map(({ day, dayEntries }) => (
          <Paper key={day} component="section" aria-label={DAY_LABELS[day]} sx={{ p: 1 }}>
            <Typography sx={{ textAlign: 'center', fontWeight: 600, mb: 1 }}>
              {day[0].toUpperCase() + day[1]}
            </Typography>
            <Box sx={{ position: 'relative', height }}>
              {hours.map((hour) => (
                <Box
                  key={hour}
                  sx={{
                    position: 'absolute',
                    top: getTop(hour * 60),
                    left: 0,
                    right: 0,
                    borderTop: 1,
                    borderColor: 'divider',
                  }}
                />
              ))}
              {dayEntries.map((entry) => {
                const [name, ...details] = getLines(entry)
                return (
                  <ButtonBase
                    key={entry.id}
                    component={Link}
                    to={`/modul/${entry.module.id}`}
                    title={[name, ...details].join('\n')}
                    sx={{
                      ...getModuleColors(entry.module.color),
                      position: 'absolute',
                      top: getTop(entry.start),
                      height: (entry.end - entry.start) * pixelsPerMinute - CARD_GAP,
                      left: `${(entry.lane / entry.laneCount) * 100}%`,
                      width: `calc(${100 / entry.laneCount}% - ${entry.laneCount > 1 ? CARD_GAP : 0}px)`,
                      p: `${CARD_PADDING}px`,
                      borderRadius: 1,
                      overflow: 'hidden',
                      display: 'block',
                      textAlign: 'center',
                      fontSize: 12,
                      lineHeight: `${LINE_HEIGHT}px`,
                      '&:hover, &.Mui-focusVisible': { filter: 'brightness(1.1)' },
                    }}
                  >
                    <Box
                      sx={{
                        fontWeight: 700,
                        overflowWrap: 'anywhere',
                        hyphens: 'auto',
                        hyphenateLimitChars: '12',
                      }}
                    >
                      {name}
                    </Box>
                    {details.map((line) => (
                      <Box
                        key={line}
                        sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                      >
                        {line}
                      </Box>
                    ))}
                  </ButtonBase>
                )
              })}
            </Box>
          </Paper>
        ))}
      </Box>
    </Box>
  )
}
