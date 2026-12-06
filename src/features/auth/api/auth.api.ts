import { apiClient } from '@/lib/api/axios'
import type { LoginRequest, LoginResponse } from '@/features/auth/types/auth'

export async function login(credentials: LoginRequest): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>(
    '/auth/login',
    credentials,
  )
  return response.data
}
