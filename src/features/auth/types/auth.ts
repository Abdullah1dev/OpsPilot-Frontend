export type LoginRequest = {
  email: string
  password: string
}

export type LoginResponse = {
  access_token: string
  token_type: 'bearer'
}

export type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated'
