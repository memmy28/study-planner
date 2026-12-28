import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Alert, Button, Chip } from '@mui/material'
import { CalendarPlusIcon, PlusIcon } from '@phosphor-icons/react'
import { deleteModule, getModules } from '../api/modules.ts'
import { deleteSemester } from '../api/semesters.ts'
import { useAuth, useUser } from '../auth/useAuth.ts'
import EmptyState from '../components/EmptyState.tsx'
import HeadingRow from '../components/HeadingRow.tsx'
import SemesterMenu from '../components/SemesterMenu.tsx'
import SemesterSection from '../components/SemesterSection.tsx'
import { formatSemester, getSemesterPhase } from '../format.ts'
import { SEMESTER_PHASE_LABELS } from '../labels.ts'
import type { Module } from '../types.ts'

export default function ModulesPage() {
  const { studyCourse } = useUser()
  const { updateUser } = useAuth()
  const [modules, setModules] = useState<Module[] | null>(null)
  const [error, setError] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    getModules()
      .then(setModules)
      .catch((err: Error) => setError(err.message))
  }, [])

  if (!studyCourse) return null

  const { semesters } = studyCourse
  // Semesters are sorted: the current one first, then the upcoming ones.
  const semester =
    semesters.find(({ id }) => String(id) === searchParams.get('semester')) ?? semesters.at(0)
  const phase = semester && getSemesterPhase(semester)

  async function save(action: () => Promise<void>) {
    try {
      await action()
      setModules(await getModules())
      setError('')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <>
      <HeadingRow
        variant="h1"
        title={semester ? `Module: ${formatSemester(semester)}` : 'Module'}
        badge={
          semester &&
          phase && (
            <>
              {semesters.length > 1 && (
                <SemesterMenu
                  semesters={semesters}
                  selectedId={semester.id}
                  onSelect={(id) => setSearchParams({ semester: String(id) }, { replace: true })}
                />
              )}
              <Chip
                size="small"
                label={SEMESTER_PHASE_LABELS[phase]}
                color={phase === 'current' ? 'primary' : 'default'}
              />
            </>
          )
        }
      >
        <Button
          component={Link}
          to={`/studium/${studyCourse.id}/semester/neu`}
          variant="contained"
          startIcon={<PlusIcon />}
        >
          Neues Semester hinzufügen
        </Button>
      </HeadingRow>

      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      )}

      {!semester && (
        <EmptyState icon={CalendarPlusIcon}>
          Füge dein erstes Semester hinzu, um deine Module zu planen.
        </EmptyState>
      )}

      {modules && semester && (
        <SemesterSection
          key={semester.id}
          semester={semester}
          modules={modules.filter(({ semesterIds }) => semesterIds.includes(semester.id))}
          onDeleteSemester={() => save(async () => updateUser(await deleteSemester(semester.id)))}
          onDeleteModule={(id) =>
            save(async () => {
              await deleteModule(id)
            })
          }
        />
      )}
    </>
  )
}
