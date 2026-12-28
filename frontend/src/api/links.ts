import type { Link } from '../types.ts'
import { request } from './client.ts'

export type NewLink = Omit<Link, 'id'>

export const getLinks = () => request<Link[]>('/links')
export const createLink = (link: NewLink) => request<Link>('/links', 'POST', link)
export const deleteLink = (id: number) => request<null>(`/links/${id}`, 'DELETE')
