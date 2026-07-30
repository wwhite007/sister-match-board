export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const request = async (path, options = {}) => {
  const response = await fetch(path, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  if (response.status === 204) return null

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new ApiError(data.message || '请求失败，请稍后重试。', response.status)
  }

  return data
}

export const authApi = {
  login: (credentials) => request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me'),
}

export const contestantsApi = {
  list: () => request('/api/contestants'),
  create: (contestant) => request('/api/contestants', {
    method: 'POST',
    body: JSON.stringify(contestant),
  }),
  update: (id, contestant) => request(`/api/contestants/${id}`, {
    method: 'PUT',
    body: JSON.stringify(contestant),
  }),
  remove: (id) => request(`/api/contestants/${id}`, { method: 'DELETE' }),
}
