export interface RefreshToken {
  id: string
  userId: string
  hash: string
  expiresAt: Date
  createdAt: Date
  revokedAt?: Date
  ip?: string
  userAgent?: string
  reused?: boolean
}
