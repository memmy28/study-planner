import { request } from './client.ts'
import type { Task } from '../types.ts'

export type NewTask = Omit<Task, 'id' | 'done' | 'module'> & { moduleId: number | null }

export const getTasks = (moduleId: number | null) =>
  request<Task[]>(moduleId === null ? '/tasks' : `/tasks?moduleId=${moduleId}`)
export const createTask = (task: NewTask) => request<Task>('/tasks', 'POST', task)
export const updateTask = (id: number, changes: Partial<Pick<Task, 'done'>>) =>
  request<Task>(`/tasks/${id}`, 'PATCH', changes)
export const deleteTask = (id: number) => request<null>(`/tasks/${id}`, 'DELETE')
