import { useEffect, useState } from 'react'
import { createTask, deleteTask, getTasks, updateTask, type NewTask } from './api/tasks.ts'
import { discardDraft, waitForSaves } from './noteDrafts.ts'
import type { Task } from './types.ts'

export function useTasks(moduleId: number | null) {
  const [tasks, setTasks] = useState<Task[] | null>(null)
  // Typed details are saved with a delay, so reloaded tasks may not know about them yet.
  const [detailChanges, setDetailChanges] = useState<Record<number, boolean>>({})
  const [error, setError] = useState('')

  useEffect(() => {
    waitForSaves()
      .then(() => getTasks(moduleId))
      .then(setTasks)
      .catch((err: Error) => setError(err.message))
  }, [moduleId])

  async function save(action: () => Promise<unknown>) {
    try {
      await action()
      setTasks(await getTasks(moduleId))
      setError('')
      return true
    } catch (err) {
      setError((err as Error).message)
      return false
    }
  }

  return {
    tasks:
      tasks &&
      tasks.map((task) => ({ ...task, hasDetails: detailChanges[task.id] ?? task.hasDetails })),
    error,
    setHasDetails: ({ id }: Task, hasDetails: boolean) =>
      setDetailChanges((changes) =>
        changes[id] === hasDetails ? changes : { ...changes, [id]: hasDetails },
      ),
    addTask: (task: NewTask) => save(() => createTask(task)),
    toggleTask: ({ id, done }: Task) => save(() => updateTask(id, { done: !done })),
    renameTask: ({ id }: Task, title: string) => save(() => updateTask(id, { title })),
    removeTasks: (removed: Task[]) =>
      save(async () => {
        for (const { id, detailsId } of removed) {
          await deleteTask(id)
          discardDraft(detailsId)
        }
      }),
  }
}
