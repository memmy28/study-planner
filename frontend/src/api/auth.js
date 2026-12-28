import { request } from './client.js'

export const getSession = () => request('/auth/session')
export const loginWithGoogle = (credential) => request('/auth/google', 'POST', { credential })
export const logout = () => request('/auth/logout', 'POST')
