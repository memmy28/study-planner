import { INTERVAL_LABELS } from './labels.ts'
import type { GradingPart, Lecture, Semester } from './types.ts'

export type SemesterPhase = 'current' | 'upcoming' | 'past'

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
  const today = new Date().toLocaleDateString('sv-SE') // sv-SE formats as YYYY-MM-DD
  if (endDate < today) return 'past'
  return startDate > today ? 'upcoming' : 'current'
}

export const formatGrade = (grade: number) => grade.toFixed(1).replace('.', ',')

const formatRoom = (room: string) => (room ? ` (${room})` : '')

export function formatLecture({ day, startTime, endTime, room, interval }: Lecture) {
  const shortDay = day[0].toUpperCase() + day[1]
  const rhythm = interval === 'weekly' ? '' : `, ${INTERVAL_LABELS[interval].toLowerCase()}`
  return `${shortDay}, ${startTime}–${endTime}${formatRoom(room)}${rhythm}`
}

function formatTime({ startTime, endTime }: GradingPart) {
  if (startTime && endTime) return ` um ${startTime}–${endTime}`
  if (startTime) return ` um ${startTime}`
  return endTime ? ` bis ${endTime}` : ''
}

export function formatGradingPart(part: GradingPart) {
  const { date, room, deadline } = part
  const time = formatTime(part)
  if (!date) return `${time ? 'Datum' : 'Termin'} noch offen${time && `,${time}`}${formatRoom(room)}`

  const day = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date(`${date}T00:00`).getDay()]
  return `${deadline ? 'bis ' : ''}${day}, ${formatDate(date)}${time}${formatRoom(room)}`
}
