import { MenuItem, type SxProps } from '@mui/material'
import type { ModuleGroup } from '../useModuleGroups.ts'
import FormField from './FormField.tsx'
import { renderModuleOptions } from './moduleOptions.tsx'

interface ModuleSelectProps {
  groups: ModuleGroup[]
  value: number | null
  onChange: (moduleId: number | null) => void
  sx?: SxProps
}

export default function ModuleSelect({ groups, value, onChange, sx }: ModuleSelectProps) {
  return (
    <FormField
      select
      label="Modul"
      value={value === null ? '' : String(value)}
      onChange={(id) => onChange(id ? Number(id) : null)}
      sx={sx}
    >
      <MenuItem value="">Kein Modul</MenuItem>
      {renderModuleOptions(groups)}
    </FormField>
  )
}
