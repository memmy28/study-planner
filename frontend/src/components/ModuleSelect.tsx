import { useEffect, useState } from 'react'
import { ListSubheader, MenuItem, type SxProps } from '@mui/material'
import { getModules } from '../api/modules.ts'
import { useUser } from '../auth/useAuth.ts'
import { formatSemester } from '../format.ts'
import type { Module } from '../types.ts'
import FormField from './FormField.tsx'

interface ModuleSelectProps {
  value: number | null
  onChange: (moduleId: number | null) => void
  sx?: SxProps
}

export default function ModuleSelect({ value, onChange, sx }: ModuleSelectProps) {
  const { studyCourse } = useUser()
  const [modules, setModules] = useState<Module[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    getModules()
      .then(setModules)
      .catch((err: Error) => setError(err.message))
  }, [])

  // Semesters are sorted: the current one first, then the upcoming ones, then the past ones.
  const semesters = studyCourse?.semesters ?? []
  const groups = semesters.map((semester) => ({
    semester,
    modules: modules.filter(
      ({ semesterIds }) => semesters.find(({ id }) => semesterIds.includes(id)) === semester,
    ),
  }))

  return (
    <FormField
      select
      label="Modul"
      value={value === null ? '' : String(value)}
      onChange={(id) => onChange(id ? Number(id) : null)}
      error={error !== ''}
      helperText={error}
      sx={sx}
    >
      <MenuItem value="">Kein Modul</MenuItem>
      {groups
        .filter((group) => group.modules.length > 0)
        .flatMap((group) => [
          // Without pointerEvents, MUI would treat a click on the heading as a selection.
          <ListSubheader key={`semester-${group.semester.id}`} sx={{ pointerEvents: 'none' }}>
            {formatSemester(group.semester)}
          </ListSubheader>,
          ...group.modules.map(({ id, name }) => (
            <MenuItem key={id} value={String(id)}>
              {name}
            </MenuItem>
          )),
        ])}
    </FormField>
  )
}
