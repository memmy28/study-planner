import { request } from './client.ts'
import type { Session, User } from '../types.ts'

export const getSession = () => request<Session>('/auth/session')
export const loginWithGoogle = (credential: string) =>
  request<{ user: User }>('/auth/google', 'POST', { credential })
export const logout = () => request<null>('/auth/logout', 'POST')
