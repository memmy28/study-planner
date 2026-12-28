import { useSearchParams } from 'react-router'
import { useUser } from './auth/useAuth.ts'

export function useSelectedSemester() {
  const { studyCourse } = useUser()
  const [searchParams] = useSearchParams()
  const semesters = studyCourse?.semesters ?? []

  // Semesters are sorted: the current one first, then the upcoming ones, then the past ones.
  return semesters.find(({ id }) => String(id) === searchParams.get('semester')) ?? semesters.at(0)
}
