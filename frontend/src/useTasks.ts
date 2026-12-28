import { useEffect, useState } from 'react'
import { createTask, deleteTask, getTasks, updateTask, type NewTask } from './api/tasks.ts'
import { discardDraft, waitForSaves } from './noteDrafts.ts'
import type { Task } from './types.ts'

export function useTasks(moduleId: number | null) {
  const [tasks, setTasks] = useState<Task[] | null>(null)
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
    tasks,
    error,
    addTask: (task: NewTask) => save(() => createTask(task)),
    toggleTask: ({ id, done }: Task) => save(() => updateTask(id, { done: !done })),
    removeTask: ({ id, detailsId }: Task) =>
      save(async () => {
        await deleteTask(id)
        discardDraft(detailsId)
      }),
  }
}
