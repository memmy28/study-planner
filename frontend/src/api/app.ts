import { request } from './client.ts'

export const stopApp = () => request<null>('/app/stop', 'POST')
