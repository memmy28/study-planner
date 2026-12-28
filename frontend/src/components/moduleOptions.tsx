import { Checkbox, ListSubheader, MenuItem } from '@mui/material'
import { formatSemester } from '../format.ts'
import type { ModuleGroup } from '../useModuleGroups.ts'

export const renderModuleOptions = (groups: ModuleGroup[], checkedIds?: number[]) =>
  groups.flatMap(({ semester, modules }) => [
    // Without pointerEvents, MUI would treat a click on the heading as a selection.
    <ListSubheader key={`semester-${semester.id}`} sx={{ pointerEvents: 'none' }}>
      {formatSemester(semester)}
    </ListSubheader>,
    ...modules.map(({ id, name }) => (
      <MenuItem key={id} value={String(id)}>
        {checkedIds && (
          <Checkbox
            size="small"
            checked={checkedIds.includes(id)}
            tabIndex={-1}
            disableRipple
            slotProps={{ input: { 'aria-hidden': true } }}
            sx={{ p: 0, mr: 1 }}
          />
        )}
        {name}
      </MenuItem>
    )),
  ])
