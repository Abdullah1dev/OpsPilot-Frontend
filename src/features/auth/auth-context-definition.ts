import { createContext } from 'react'
import type { AuthStatus, LoginRequest } from '@/features/auth/types/auth'

export type AuthContextValue = {
  status: AuthStatus
  accessToken: string | null
  expiresAt: number | null
  login: (credentials: LoginRequest) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
