import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react'
import { login as loginRequest } from '@/features/auth/api/auth.api'
import type { AuthStatus, LoginRequest } from '@/features/auth/types/auth'
import {
  configureApiUnauthorizedHandler,
  setApiAccessToken,
} from '@/lib/api/axios'
import { getJwtExpiration, isJwtExpired } from '@/lib/api/token'
import {
  AuthContext,
  type AuthContextValue,
} from '@/features/auth/auth-context-definition'

export function AuthProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<AuthStatus>('unauthenticated')
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [expiresAt, setExpiresAt] = useState<number | null>(null)
  const expirationTimer = useRef<number | null>(null)

  const clearSession = useCallback(() => {
    if (expirationTimer.current !== null) {
      window.clearTimeout(expirationTimer.current)
      expirationTimer.current = null
    }
    setAccessToken(null)
    setExpiresAt(null)
    setApiAccessToken(null)
    setStatus('unauthenticated')
  }, [])

  useEffect(() => {
    configureApiUnauthorizedHandler(clearSession)
    return () => {
      configureApiUnauthorizedHandler(null)
      if (expirationTimer.current !== null) {
        window.clearTimeout(expirationTimer.current)
      }
    }
  }, [clearSession])

  const establishSession = useCallback((token: string) => {
    if (expirationTimer.current !== null) {
      window.clearTimeout(expirationTimer.current)
    }

    if (isJwtExpired(token)) {
      clearSession()
      return
    }

    const expiration = getJwtExpiration(token)
    setAccessToken(token)
    setExpiresAt(expiration)
    setApiAccessToken(token)
    setStatus('authenticated')

    if (expiration !== null) {
      expirationTimer.current = window.setTimeout(
        clearSession,
        Math.max(expiration - Date.now(), 0),
      )
    }
  }, [clearSession])

  const login = useCallback(async (credentials: LoginRequest) => {
    const response = await loginRequest(credentials)
    establishSession(response.access_token)
  }, [establishSession])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      accessToken,
      expiresAt,
      login,
      logout: clearSession,
    }),
    [status, accessToken, expiresAt, login, clearSession],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
