import { useEffect, useState } from 'react'
import { getModules } from './api/modules.ts'
import { useUser } from './auth/useAuth.ts'
import type { Module, Semester } from './types.ts'

export interface ModuleGroup {
  semester: Semester
  modules: Module[]
}

export function useModuleGroups() {
  const { studyCourse } = useUser()
  const [modules, setModules] = useState<Module[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getModules()
      .then(setModules)
      .catch((err: Error) => setError(err.message))
  }, [])

  // Semesters are sorted: the current one first, then the upcoming ones, then the past ones.
  const semesters = studyCourse?.semesters ?? []
  const groups: ModuleGroup[] = semesters
    .map((semester) => ({
      semester,
      modules: (modules ?? []).filter(
        ({ semesterIds }) => semesters.find(({ id }) => semesterIds.includes(id)) === semester,
      ),
    }))
    .filter((group) => group.modules.length > 0)

  return { groups, loading: modules === null && !error, error }
}
