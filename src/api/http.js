import axios from 'axios'

export const TOKEN_KEY = 'tcm_token'

const http = axios.create({ baseURL: '/api/v1', timeout: 20000 })

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export class ApiError extends Error {
  constructor(code, message, status, detail) {
    super(message || code)
    this.code = code
    this.status = status
    this.detail = detail
  }
}

function toApiError(payload, status) {
  const error = (payload && payload.error) || {}
  return new ApiError(
    error.code || 'internal',
    error.message || '请求失败',
    status,
    error.detail
  )
}

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response && error.response.status
    if (status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      if (!location.pathname.startsWith('/login')) {
        location.href = `/login?redirect=${encodeURIComponent(location.pathname)}`
      }
    }
    const payload = error.response && error.response.data
    return Promise.reject(toApiError(payload, status))
  }
)

export default http
