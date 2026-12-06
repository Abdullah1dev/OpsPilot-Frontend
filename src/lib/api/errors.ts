import axios from 'axios'

export type ApiValidationDetail = {
  loc?: Array<string | number>
  msg: string
  type: string
}

export type ApiError = {
  message: string
  status?: number
  validationErrors?: ApiValidationDetail[]
}

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    const data = error.response?.data as
      | { detail?: string | ApiValidationDetail[] }
      | undefined

    if (typeof data?.detail === 'string') {
      return { message: data.detail, status }
    }

    if (Array.isArray(data?.detail)) {
      return {
        message: 'Please correct the highlighted fields.',
        status,
        validationErrors: data.detail,
      }
    }

    if (error.code === 'ERR_NETWORK') {
      return {
        message: 'Unable to reach OpsPilot. Check that the backend is running.',
        status,
      }
    }

    return {
      message: error.message || 'An unexpected request error occurred.',
      status,
    }
  }

  return { message: 'An unexpected error occurred.' }
}
