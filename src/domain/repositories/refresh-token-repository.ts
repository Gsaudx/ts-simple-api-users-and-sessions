import { RefreshToken } from '../entities/refresh-token.js'

export interface RefreshTokenRepository {
  create(data: Omit<RefreshToken, 'createdAt'>): Promise<RefreshToken>
  findValid(token: string): Promise<RefreshToken | null>
  revoke(token: string): Promise<void>
  revokeAllForUser(userId: string): Promise<void>
}

export class InMemoryRefreshTokenRepository implements RefreshTokenRepository {
  private tokens = new Map<string, RefreshToken>()

  async create(data: Omit<RefreshToken, 'createdAt'>) {
    const item: RefreshToken = { ...data, createdAt: new Date() }
    this.tokens.set(item.token, item)
    return item
  }

  async findValid(token: string) {
    const t = this.tokens.get(token)
    if (!t) return null
    if (t.revokedAt) return null
    if (t.expiresAt.getTime() < Date.now()) return null
    return t
  }

  async revoke(token: string) {
    const t = this.tokens.get(token)
    if (t && !t.revokedAt) t.revokedAt = new Date()
  }

  async revokeAllForUser(userId: string) {
    for (const t of this.tokens.values()) if (t.userId === userId && !t.revokedAt) t.revokedAt = new Date()
  }
}
