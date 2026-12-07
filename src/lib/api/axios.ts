import axios from 'axios'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api'

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
})

let accessToken: string | null = null
let onUnauthorized: (() => void) | null = null

export function setApiAccessToken(token: string | null) {
  accessToken = token
}

export function configureApiUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler
}

apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url ?? ''
      if (!requestUrl.endsWith('/auth/login')) {
        setApiAccessToken(null)
        onUnauthorized?.()
      }
    }
    return Promise.reject(error)
  },
)
