import { request } from './client.ts'
import type { User } from '../types.ts'

export const createStudyCourse = (name: string) => request<User>('/study-courses', 'POST', { name })
export const renameStudyCourse = (id: number, name: string) =>
  request<User>(`/study-courses/${id}`, 'PATCH', { name })
export const activateStudyCourse = (id: number) =>
  request<User>(`/study-courses/${id}/activate`, 'POST')
export const deleteStudyCourse = (id: number) =>
  request<User>(`/study-courses/${id}`, 'DELETE')
