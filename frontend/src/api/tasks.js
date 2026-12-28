// All requests to the backend go through this file.
async function request(path, method = 'GET', body) {
  const res = await fetch(`/api/tasks${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const data = await res.json().catch(() => null)
    throw new Error(data?.error ?? 'Could not reach the backend. Is it running?')
  }
  return res.status === 204 ? null : res.json()
}

export const getTasks = () => request('')
export const createTask = (task) => request('', 'POST', task)
export const updateTask = (id, changes) => request(`/${id}`, 'PATCH', changes)
export const deleteTask = (id) => request(`/${id}`, 'DELETE')
