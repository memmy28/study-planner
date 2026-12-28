import { request } from './client.ts'

export const setGradingPartDone = (id: number, done: boolean) =>
  request<null>(`/grading-parts/${id}`, 'PATCH', { done })
