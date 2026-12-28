import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { Box, Chip } from '@mui/material'
import { useUser } from '../auth/useAuth.ts'
import { formatSemester, getSemesterPhase } from '../format.ts'
import { SEMESTER_PHASE_LABELS } from '../labels.ts'
import type { Semester } from '../types.ts'
import HeadingRow from './HeadingRow.tsx'
import SemesterMenu from './SemesterMenu.tsx'

export default function SemesterHeading({
  title,
  semester,
  children,
}: {
  title: string
  semester?: Semester
  children?: ReactNode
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
    <Box>
      <HeadingRow
        variant="h1"
        singleRow
        title={`${title}: ${formatSemester(semester)}`}
        badge={
          <SemesterMenu
            studyCourse={studyCourse}
            selectedId={semester.id}
            onSelect={selectSemester}
          />
        }
      >
        {children}
      </HeadingRow>
      <Chip
        size="small"
        label={SEMESTER_PHASE_LABELS[phase]}
        color={phase === 'current' ? 'primary' : 'default'}
        sx={{ mt: 1 }}
      />
    </Box>
  )
}
