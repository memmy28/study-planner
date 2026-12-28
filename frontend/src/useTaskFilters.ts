import { useSearchParams } from 'react-router'
import type { Task } from './types.ts'

export const TASK_SORT_LABELS = {
  neueste: 'Zuletzt hinzugefügt',
  frueheste: 'Früheste Fälligkeit',
  spaeteste: 'Späteste Fälligkeit',
}

export type TaskSort = keyof typeof TASK_SORT_LABELS

const DEFAULT_SORT: TaskSort = 'neueste'

export interface TaskFilters {
  important: boolean
  moduleIds: number[]
  sort: TaskSort
}

const isTaskSort = (value: string | null): value is TaskSort =>
  value !== null && Object.hasOwn(TASK_SORT_LABELS, value)

export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const sort = searchParams.get('sortierung')

  const filters: TaskFilters = {
    important: searchParams.has('wichtig'),
    moduleIds: searchParams.getAll('modul').map(Number),
    sort: isTaskSort(sort) ? sort : DEFAULT_SORT,
  }

  function updateFilters(changes: Partial<TaskFilters>) {
    const next = { ...filters, ...changes }
    setSearchParams(
      (params) => {
        params.delete('wichtig')
        params.delete('modul')
        params.delete('sortierung')
        if (next.important) params.set('wichtig', '1')
        for (const id of next.moduleIds) params.append('modul', String(id))
        if (next.sort !== DEFAULT_SORT) params.set('sortierung', next.sort)
        return params
      },
      { replace: true, preventScrollReset: true },
    )
  }

  return { filters, updateFilters }
}

function compareTasks(a: Task, b: Task, sort: TaskSort) {
  if (a.done !== b.done) return a.done ? 1 : -1
  if (sort === 'neueste') return b.id - a.id
  if (a.dueDate === b.dueDate) return 0
  if (a.dueDate === null) return 1
  if (b.dueDate === null) return -1
  const order = a.dueDate < b.dueDate ? -1 : 1
  return sort === 'frueheste' ? order : -order
}

export const applyTaskFilters = (tasks: Task[], { important, moduleIds, sort }: TaskFilters) =>
  tasks
    .filter(
      (task) =>
        (!important || task.important) &&
        (moduleIds.length === 0 || (task.module !== null && moduleIds.includes(task.module.id))),
    )
    .sort((a, b) => compareTasks(a, b, sort))
