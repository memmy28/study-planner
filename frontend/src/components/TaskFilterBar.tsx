import { IconButton, MenuItem, Stack, TextField, Tooltip } from '@mui/material'
import { StarIcon } from '@phosphor-icons/react'
import type { ModuleGroup } from '../useModuleGroups.ts'
import { TASK_SORT_LABELS, type TaskFilters, type TaskSort } from '../useTaskFilters.ts'
import FormField from './FormField.tsx'
import { renderModuleOptions } from './moduleOptions.tsx'

const selectSx = { flex: '1 1 0', minWidth: 0, maxWidth: 220 }

interface TaskFilterBarProps {
  filters: TaskFilters
  moduleGroups?: ModuleGroup[]
  onChange: (changes: Partial<TaskFilters>) => void
}

export default function TaskFilterBar({ filters, moduleGroups, onChange }: TaskFilterBarProps) {
  const { important, moduleIds, sort } = filters
  const selectedNames = (moduleGroups ?? [])
    .flatMap(({ modules }) => modules)
    .filter(({ id }) => moduleIds.includes(id))
    .map(({ name }) => name)

  return (
    <Stack
      role="group"
      aria-label="ToDos filtern und sortieren"
      direction="row"
      useFlexGap
      spacing={1.5}
      sx={{ flex: 1, minWidth: 0, alignItems: 'center' }}
    >
      {moduleGroups && (
        <TextField
          select
          size="small"
          label="Module"
          value={moduleIds.map(String)}
          onChange={(event) =>
            onChange({ moduleIds: (event.target.value as unknown as string[]).map(Number) })
          }
          slotProps={{
            inputLabel: { shrink: true },
            select: {
              multiple: true,
              displayEmpty: true,
              renderValue: () => selectedNames.join(', ') || 'Alle Module',
            },
          }}
          sx={selectSx}
        >
          {moduleGroups.length === 0 && <MenuItem disabled>Noch keine Module vorhanden</MenuItem>}
          {renderModuleOptions(moduleGroups, moduleIds)}
        </TextField>
      )}
      <FormField
        select
        label="Sortieren nach"
        value={sort}
        onChange={(value) => onChange({ sort: value as TaskSort })}
        sx={selectSx}
      >
        {Object.entries(TASK_SORT_LABELS).map(([value, label]) => (
          <MenuItem key={value} value={value}>
            {label}
          </MenuItem>
        ))}
      </FormField>
      <Tooltip title="Nur wichtige anzeigen">
        <IconButton
          aria-pressed={important}
          color={important ? 'primary' : 'default'}
          onClick={() => onChange({ important: !important })}
          sx={{
            width: 40,
            height: 40,
            flexShrink: 0,
            borderRadius: 1,
            border: '1px solid',
            borderColor: (theme) =>
              important
                ? theme.vars.palette.primary.main
                : theme.alpha(theme.vars.palette.common.onBackground, 0.23),
            '&:hover': { borderColor: important ? 'primary.main' : 'text.primary' },
          }}
        >
          <StarIcon size={20} weight={important ? 'fill' : 'regular'} />
        </IconButton>
      </Tooltip>
    </Stack>
  )
}
