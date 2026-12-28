import { request } from './client.ts'
import type { Module, ModuleInput, Professor } from '../types.ts'

export const getModules = () => request<Module[]>('/modules')
export const getModule = (id: number) => request<Module>(`/modules/${id}`)
export const createModule = (module: ModuleInput) => request<Module>('/modules', 'POST', module)
export const updateModule = (id: number, module: ModuleInput) =>
  request<Module>(`/modules/${id}`, 'PUT', module)
export const deleteModule = (id: number) => request<null>(`/modules/${id}`, 'DELETE')
export const getProfessors = () => request<Professor[]>('/professors')
