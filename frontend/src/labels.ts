import type { SemesterPhase } from './format.ts'
import type { Day, GradeStatus, GradingPartKind, Interval, ModuleStatus } from './types.ts'

export const MODULE_STATUS_LABELS: Record<ModuleStatus, string> = {
  upcoming: 'Geplant',
  ongoing: 'Läuft',
  passed: 'Bestanden',
  aborted: 'Abgebrochen',
}

export const SEMESTER_PHASE_LABELS: Record<SemesterPhase, string> = {
  current: 'Aktuelles Semester',
  upcoming: 'Zukünftig',
  past: 'Abgeschlossen',
}

export const GRADE_STATUS_LABELS: Record<GradeStatus, string> = {
  not_finished: 'Offen',
  finished_but_not_graded: 'Noch nicht bewertet',
  failed: 'Nicht bestanden',
  passed: 'Bestanden',
}

export const GRADING_PART_KIND_LABELS: Record<GradingPartKind, string> = {
  exam: 'Prüfung',
  presentation: 'Präsentation',
  paper: 'Hausarbeit',
  project: 'Projekt',
  other: 'Sonstiges',
}

export const DAY_LABELS: Record<Day, string> = {
  mo: 'Montag',
  di: 'Dienstag',
  mi: 'Mittwoch',
  do: 'Donnerstag',
  fr: 'Freitag',
  sa: 'Samstag',
  so: 'Sonntag',
}

export const INTERVAL_LABELS: Record<Interval, string> = {
  weekly: 'Wöchentlich',
  biweekly: 'Alle zwei Wochen',
  monthly: 'Monatlich',
}

export const POSSIBLE_GRADES = [1.0, 1.3, 1.7, 2.0, 2.3, 2.7, 3.0, 3.3, 3.7, 4.0, 5.0]
