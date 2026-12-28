import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Alert, Box, Button, Tab, Tabs } from '@mui/material'
import { CalendarBlankIcon, PlusIcon } from '@phosphor-icons/react'
import { setGradingPartDone } from '../api/gradingParts.ts'
import { createLink, deleteLink, getLinks } from '../api/links.ts'
import { getModules } from '../api/modules.ts'
import { useUser } from '../auth/useAuth.ts'
import EmptyState from '../components/EmptyState.tsx'
import GradingPartCalendar from '../components/GradingPartCalendar.tsx'
import GradingPartList from '../components/GradingPartList.tsx'
import LinkDialog from '../components/LinkDialog.tsx'
import LinkList from '../components/LinkList.tsx'
import ModuleTable from '../components/ModuleTable.tsx'
import SemesterHeading from '../components/SemesterHeading.tsx'
import Timetable from '../components/Timetable.tsx'
import { getGradingParts, type GradingPartEntry } from '../gradingParts.ts'
import type { Link, Module } from '../types.ts'
import { useSelectedSemester } from '../useSelectedSemester.ts'

const TAB_LABELS = {
  stundenplan: 'Stundenplan',
  pruefungsphase: 'Prüfungsphase',
  module: 'Module',
  links: 'Links',
}

type TabName = keyof typeof TAB_LABELS

const isTabName = (value: string | null): value is TabName =>
  value !== null && Object.hasOwn(TAB_LABELS, value)

export default function OverviewPage() {
  const { studyCourse } = useUser()
  const [allModules, setAllModules] = useState<Module[] | null>(null)
  const [links, setLinks] = useState<Link[] | null>(null)
  const [addingLink, setAddingLink] = useState(false)
  const [error, setError] = useState('')
  const semester = useSelectedSemester()
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const tab = isTabName(tabParam) ? tabParam : 'stundenplan'

  useEffect(() => {
    getModules()
      .then(setAllModules)
      .catch((err: Error) => setError(err.message))
  }, [])

  const studyCourseId = studyCourse?.id

  useEffect(() => {
    getLinks()
      .then(setLinks)
      .catch((err: Error) => setError(err.message))
  }, [studyCourseId])

  if (!studyCourse) return null

  if (!semester) {
    return (
      <>
        <SemesterHeading title="Übersicht" />
        <EmptyState icon={CalendarBlankIcon}>
          Noch kein Semester vorhanden. Unter „Mein Studium“ kannst du eins hinzufügen.
        </EmptyState>
      </>
    )
  }

  async function removeLink({ id }: Link) {
    try {
      await deleteLink(id)
      setLinks(await getLinks())
      setError('')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function toggleDone({ id, done }: GradingPartEntry) {
    if (id === null) return
    try {
      await setGradingPartDone(id, !done)
      setAllModules(await getModules())
      setError('')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const modules = allModules?.filter(({ semesterIds }) => semesterIds.includes(semester.id))
  const gradingParts = modules && getGradingParts(modules, semester)

  return (
    <>
      <SemesterHeading title="Übersicht" semester={semester} />

      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      )}

      <Tabs
        value={tab}
        onChange={(_event, value: TabName) =>
          setSearchParams(
            (params) => {
              params.set('tab', value)
              return params
            },
            { replace: true },
          )
        }
        variant="scrollable"
        aria-label="Bereiche der Übersicht"
        sx={{ mt: 3, mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        {Object.entries(TAB_LABELS).map(([value, label]) => (
          <Tab
            key={value}
            value={value}
            label={label}
            id={`tab-${value}`}
            aria-controls={tab === value ? `tabpanel-${value}` : undefined}
          />
        ))}
      </Tabs>

      {modules && gradingParts && (
        <Box role="tabpanel" id={`tabpanel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === 'stundenplan' && <Timetable modules={modules} />}
          {tab === 'pruefungsphase' && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' },
                gap: 3,
                alignItems: 'start',
              }}
            >
              <GradingPartList entries={gradingParts} onToggle={toggleDone} />
              <GradingPartCalendar key={semester.id} entries={gradingParts} />
            </Box>
          )}
          {tab === 'module' && <ModuleTable modules={modules} />}
          {tab === 'links' && links && (
            <>
              <LinkList links={links} onDelete={removeLink} />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button
                  variant="contained"
                  startIcon={<PlusIcon />}
                  onClick={() => setAddingLink(true)}
                >
                  Neuen Link hinzufügen
                </Button>
              </Box>
            </>
          )}
        </Box>
      )}

      {addingLink && (
        <LinkDialog
          onClose={() => setAddingLink(false)}
          onSave={async (link) => {
            await createLink(link)
            setLinks(await getLinks())
          }}
        />
      )}
    </>
  )
}
