import { request } from './client.ts'
import type { Task } from '../types.ts'

type NewTask = Omit<Task, 'id' | 'done'>

export const getTasks = () => request<Task[]>('/tasks')
export const createTask = (task: NewTask) => request<Task>('/tasks', 'POST', task)
export const updateTask = (id: number, changes: Partial<NewTask & Pick<Task, 'done'>>) =>
  request<Task>(`/tasks/${id}`, 'PATCH', changes)
export const deleteTask = (id: number) => request<null>(`/tasks/${id}`, 'DELETE')
