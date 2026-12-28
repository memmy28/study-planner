export const request = <T>(path: string, method = 'GET', body?: unknown) =>
  send<T>(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })

export const upload = <T>(path: string, file: File) =>
  send<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: file,
  })

async function send<T>(path: string, init: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, init)
  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event('logged-out'))
    const data = await res.json().catch(() => null)
    throw new Error(data?.error ?? 'Das Backend ist nicht erreichbar. Läuft es?')
  }
  return res.status === 204 ? (null as T) : res.json()
}
