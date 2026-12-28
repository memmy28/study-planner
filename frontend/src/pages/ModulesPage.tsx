import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Alert, Button } from '@mui/material'
import { CalendarPlusIcon, PlusIcon } from '@phosphor-icons/react'
import { deleteModule, getModules } from '../api/modules.ts'
import { createSemester, deleteSemester } from '../api/semesters.ts'
import { useAuth, useUser } from '../auth/useAuth.ts'
import EmptyState from '../components/EmptyState.tsx'
import HeadingRow from '../components/HeadingRow.tsx'
import SemesterDialog from '../components/SemesterDialog.tsx'
import SemesterHeading from '../components/SemesterHeading.tsx'
import SemesterSection from '../components/SemesterSection.tsx'
import type { Module } from '../types.ts'
import { useSelectedSemester } from '../useSelectedSemester.ts'

export default function ModulesPage() {
  const { studyCourse } = useUser()
  const { updateUser } = useAuth()
  const [modules, setModules] = useState<Module[] | null>(null)
  const [addingSemester, setAddingSemester] = useState(false)
  const [error, setError] = useState('')
  const semester = useSelectedSemester()

  useEffect(() => {
    getModules()
      .then(setModules)
      .catch((err: Error) => setError(err.message))
  }, [])

  if (!studyCourse) return null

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
      {semester ? (
        <SemesterHeading title="Module" semester={semester}>
          <Button
            component={Link}
            to={`/semester/${semester.id}/modul/neu`}
            variant="contained"
            startIcon={<PlusIcon />}
            sx={{ ml: 'auto', flexShrink: 0 }}
          >
            Neues Modul
          </Button>
        </SemesterHeading>
      ) : (
        <HeadingRow variant="h1" title="Module">
          <Button
            variant="contained"
            startIcon={<PlusIcon />}
            onClick={() => setAddingSemester(true)}
          >
            Neues Semester hinzufügen
          </Button>
        </HeadingRow>
      )}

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

      {addingSemester && (
        <SemesterDialog
          onSave={(input) => createSemester(studyCourse.id, input)}
          onClose={() => setAddingSemester(false)}
        />
      )}
    </>
  )
}
