import { useSearchParams } from 'react-router'
import { Chip } from '@mui/material'
import { useUser } from '../auth/useAuth.ts'
import { formatSemester, getSemesterPhase } from '../format.ts'
import { SEMESTER_PHASE_LABELS } from '../labels.ts'
import type { Semester } from '../types.ts'
import HeadingRow from './HeadingRow.tsx'
import SemesterMenu from './SemesterMenu.tsx'

export default function SemesterHeading({
  title,
  semester,
}: {
  title: string
  semester?: Semester
}) {
  const { studyCourse } = useUser()
  const [, setSearchParams] = useSearchParams()

  if (!studyCourse || !semester) return <HeadingRow variant="h1" title={title} />

  const phase = getSemesterPhase(semester)

  function selectSemester(id: number) {
    setSearchParams(
      (params) => {
        params.set('semester', String(id))
        return params
      },
      { replace: true },
    )
  }

  return (
    <HeadingRow
      variant="h1"
      title={`${title}: ${formatSemester(semester)}`}
      badge={
        <>
          <SemesterMenu
            studyCourseId={studyCourse.id}
            semesters={studyCourse.semesters}
            selectedId={semester.id}
            onSelect={selectSemester}
          />
          <Chip
            size="small"
            label={SEMESTER_PHASE_LABELS[phase]}
            color={phase === 'current' ? 'primary' : 'default'}
          />
        </>
      }
    />
  )
}
