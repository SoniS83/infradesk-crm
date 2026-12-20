const BASE = '/api'
export const TOKEN_KEY = 'propdesk_token'
export const SESSION_KEY = 'propdesk_user'

function authHeaders() {
  const token = localStorage.getItem(TOKEN_KEY)
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function handleUnauthorized(path) {
  if (path === '/auth/login') return
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(SESSION_KEY)
  if (window.location.pathname !== '/login') window.location.assign('/login')
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...(options.headers || {}),
    },
  })
  if (res.status === 401) handleUnauthorized(path)
  if (!res.ok) {
    let msg = `Request failed (${res.status})`
    try {
      const body = await res.json()
      msg = body.error || msg
    } catch {
      /* ignore */
    }
    throw new Error(msg)
  }
  if (res.status === 204) return null
  const text = await res.text()
  if (!text) return null
  return JSON.parse(text)
}

export const api = {
  get: (collection, id) =>
    id != null ? request(`/${collection}/${id}`) : request(`/${collection}`),
  create: (collection, data) =>
    request(`/${collection}`, { method: 'POST', body: JSON.stringify(data) }),
  update: (collection, id, data) =>
    request(`/${collection}/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  patch: (collection, id, data) =>
    request(`/${collection}/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (collection, id) =>
    request(`/${collection}/${id}`, { method: 'DELETE' }),
  uploadAvatar: async (file, userId) => {
    const fd = new FormData()
    // Text fields first so multer can read userId for the filename
    if (userId != null) fd.append('userId', `user-${userId}`)
    fd.append('avatar', file)
    const res = await fetch(`${BASE}/upload/avatar`, { method: 'POST', body: fd, headers: authHeaders() })
    if (res.status === 401) handleUnauthorized('/upload/avatar')
    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body.error || 'Upload failed')
    }
    return res.json()
  },
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => request('/auth/me'),
  health: () => request(''),
}

export default api
