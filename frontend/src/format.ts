import type { Semester } from './types.ts'

export const formatDate = (date: string) => new Date(`${date}T00:00`).toLocaleDateString('de-DE')

export function formatSemester({ kind, year }: Pick<Semester, 'kind' | 'year'>) {
  if (kind === 'summer') return `Sommersemester ${year}`
  const nextYear = String((year + 1) % 100).padStart(2, '0')
  return `Wintersemester ${year}/${nextYear}`
}
