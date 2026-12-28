import { request } from './client.ts'
import type { Task } from '../types.ts'

export type NewTask = Pick<Task, 'title' | 'dueDate' | 'important'> & { moduleId: number | null }

export const getTasks = (moduleId: number | null) =>
  request<Task[]>(moduleId === null ? '/tasks' : `/tasks?moduleId=${moduleId}`)
export const createTask = (task: NewTask) => request<Task>('/tasks', 'POST', task)
export const updateTask = (id: number, changes: Partial<Pick<Task, 'title' | 'done'>>) =>
  request<Task>(`/tasks/${id}`, 'PATCH', changes)
export const deleteTask = (id: number) => request<null>(`/tasks/${id}`, 'DELETE')
