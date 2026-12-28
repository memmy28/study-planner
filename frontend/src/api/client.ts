export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event('logged-out'))
    const data = await res.json().catch(() => null)
    throw new Error(data?.error ?? 'Das Backend ist nicht erreichbar. Läuft es?')
  }
  return res.status === 204 ? (null as T) : res.json()
}
