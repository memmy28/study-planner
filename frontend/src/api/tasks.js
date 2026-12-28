import { request } from './client.js'

export const getTasks = () => request('/tasks')
export const createTask = (task) => request('/tasks', 'POST', task)
export const updateTask = (id, changes) => request(`/tasks/${id}`, 'PATCH', changes)
export const deleteTask = (id) => request(`/tasks/${id}`, 'DELETE')
