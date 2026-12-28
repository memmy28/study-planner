import { GRADING_PART_KIND_LABELS, INTERVAL_LABELS } from './labels.ts'
import type { GradingPart, Lecture, Semester } from './types.ts'

export type SemesterPhase = 'current' | 'upcoming' | 'past'

// The sv-SE locale formats dates as YYYY-MM-DD.
export const toIsoDate = (date: Date) => date.toLocaleDateString('sv-SE')

export const formatPossessive = (name: string) => (/[sßxz]$/i.test(name) ? `${name}’` : `${name}s`)

export const formatDate = (date: string) =>
  new Date(`${date}T00:00`).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })

export function formatSemester({ kind, year }: Pick<Semester, 'kind' | 'year'>) {
  if (kind === 'summer') return `Sommersemester ${year}`
  const nextYear = String((year + 1) % 100).padStart(2, '0')
  return `Wintersemester ${year}/${nextYear}`
}

export const formatSemesterShort = (semester: Semester) =>
  formatSemester(semester).replace('Sommersemester', 'SoSe').replace('Wintersemester', 'WiSe')

export function getSemesterPhase({ startDate, endDate }: Semester): SemesterPhase {
  const today = toIsoDate(new Date())
  if (endDate < today) return 'past'
  return startDate > today ? 'upcoming' : 'current'
}

export const formatGrade = (grade: number) => grade.toFixed(1).replace('.', ',')

export const formatFileSize = (bytes: number) =>
  bytes < 1_000_000
    ? `${Math.ceil(bytes / 1000)} KB`
    : `${(bytes / 1_000_000).toFixed(1).replace('.', ',')} MB`

const formatRoom = (room: string) => (room ? ` (${room})` : '')

export function formatLecture({ day, startTime, endTime, room, interval }: Lecture) {
  const shortDay = day[0].toUpperCase() + day[1]
  const rhythm = interval === 'weekly' ? '' : `, ${INTERVAL_LABELS[interval].replace(/^./, (letter) => letter.toLowerCase())}`
  return `${shortDay}, ${startTime}–${endTime}${formatRoom(room)}${rhythm}`
}

export const isSubmission = ({ kind, deadline }: GradingPart) => deadline && kind !== 'exam'

export const formatGradingPartKind = (part: GradingPart) =>
  `${isSubmission(part) ? 'Abgabe: ' : ''}${GRADING_PART_KIND_LABELS[part.kind]}`

function formatTime({ startTime, endTime }: GradingPart) {
  if (startTime && endTime) return ` um ${startTime}–${endTime}`
  if (startTime) return ` um ${startTime}`
  return endTime ? ` bis ${endTime}` : ''
}

export function formatGradingPart(part: GradingPart) {
  const { date, room } = part
  const time = formatTime(part)
  if (!date) return `${time ? 'Datum' : 'Termin'} noch offen${time && `,${time}`}${formatRoom(room)}`

  const day = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date(`${date}T00:00`).getDay()]
  return `${isSubmission(part) ? 'bis ' : ''}${day}, ${formatDate(date)}${time}${formatRoom(room)}`
}

export const formatNoteTitle = (title: string) => title.trim() || 'Neue Notiz'
