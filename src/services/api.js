// One place for talking to the backend, so every page calls the API the same way.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export async function apiGet(path, token) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.detail || `Request failed (${response.status})`)
  }

  return response.json()
}
