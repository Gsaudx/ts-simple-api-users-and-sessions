import jwt, { SignOptions } from 'jsonwebtoken'

export interface TokenPair {
  accessToken: string
  refreshToken: string
  accessTokenExpiresAt: Date
  refreshTokenExpiresAt: Date
}

const accessSecret = process.env.JWT_SECRET || 'dev'
const refreshSecret = process.env.JWT_REFRESH_SECRET || 'dev_refresh'

export function signAccessToken(payload: object, options?: SignOptions) {
  const exp = process.env.ACCESS_TOKEN_TTL || '15m'
  const token = jwt.sign(payload, accessSecret, { expiresIn: exp, ...(options || {}) } as any)
  const decoded = jwt.decode(token) as any
  return { token, expiresAt: new Date(decoded.exp * 1000) }
}

export function signRefreshToken(payload: object, options?: SignOptions) {
  const exp = process.env.REFRESH_TOKEN_TTL || '7d'
  const token = jwt.sign(payload, refreshSecret, { expiresIn: exp, ...(options || {}) } as any)
  const decoded = jwt.decode(token) as any
  return { token, expiresAt: new Date(decoded.exp * 1000) }
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, accessSecret)
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, refreshSecret)
}
