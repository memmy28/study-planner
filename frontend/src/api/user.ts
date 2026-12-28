import { request } from './client.ts'
import type { User } from '../types.ts'

export const updateDisplayName = (displayName: string) =>
  request<User>('/user', 'PATCH', { displayName })
