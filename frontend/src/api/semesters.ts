import { request } from './client.ts'
import type { Semester, User } from '../types.ts'

export type SemesterInput = Omit<Semester, 'id'>

export const createSemester = (studyCourseId: number, semester: SemesterInput) =>
  request<User>('/semesters', 'POST', { studyCourseId, ...semester })
export const updateSemester = (id: number, semester: SemesterInput) =>
  request<User>(`/semesters/${id}`, 'PUT', semester)
export const deleteSemester = (id: number) => request<User>(`/semesters/${id}`, 'DELETE')
