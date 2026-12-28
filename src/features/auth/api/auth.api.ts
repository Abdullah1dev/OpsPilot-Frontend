import { apiClient } from '@/lib/api/axios'
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UserResponse,
} from '@/features/auth/types/auth'

export async function login(credentials: LoginRequest): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>(
    '/auth/login',
    credentials,
  )
  return response.data
}

export async function register(
  payload: RegisterRequest,
): Promise<UserResponse> {
  const response = await apiClient.post<UserResponse>(
    '/auth/register',
    payload,
  )
  return response.data
}
