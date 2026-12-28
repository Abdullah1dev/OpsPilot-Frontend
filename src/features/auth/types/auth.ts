export type LoginRequest = {
  email: string
  password: string
}

export type LoginResponse = {
  access_token: string
  token_type: 'bearer'
}

export type RegisterRequest = {
  email: string
  password: string
}

export type UserResponse = {
  id: number
  email: string
  role: string
  is_active: boolean
}

export type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated'

