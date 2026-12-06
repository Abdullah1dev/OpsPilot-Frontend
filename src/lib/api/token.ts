type JwtExpiryPayload = {
  exp?: number
}

export function getJwtExpiration(token: string): number | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const payload = JSON.parse(
      decodeURIComponent(
        Array.from(atob(padded), (character) =>
          `%${character.charCodeAt(0).toString(16).padStart(2, '0')}`,
        ).join(''),
      ),
    ) as JwtExpiryPayload

    return typeof payload.exp === 'number' ? payload.exp * 1000 : null
  } catch {
    return null
  }
}

export function isJwtExpired(token: string, now = Date.now()): boolean {
  const expiration = getJwtExpiration(token)
  return expiration !== null && expiration <= now
}
