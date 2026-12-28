import type { GradingPart, Module, Semester } from './types.ts'

export type GradingPartEntry = GradingPart & { module: Module }

const sortKey = ({ date, startTime }: GradingPart) => `${date ?? '9999'} ${startTime ?? ''}`

export const compareByDate = (a: GradingPart, b: GradingPart) =>
  sortKey(a).localeCompare(sortKey(b))

// A repeated module also contains attempts from earlier semesters, which are left out here.
export const getGradingParts = (modules: Module[], semester: Semester): GradingPartEntry[] =>
  modules
    .flatMap((module) =>
      module.grades.flatMap(({ parts }) => parts.map((part) => ({ ...part, module }))),
    )
    .filter(({ date }) => !date || date >= semester.startDate)
    .sort((a, b) => Number(a.done) - Number(b.done) || compareByDate(a, b))
