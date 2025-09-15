import { RefreshToken } from '../entities/refresh-token.js'

export interface RefreshTokenRepository {
  create(data: Omit<RefreshToken, 'createdAt'>): Promise<RefreshToken>
  findByHash(hash: string): Promise<RefreshToken | null>
  findValid(hash: string): Promise<RefreshToken | null>
  revoke(hash: string, reused?: boolean): Promise<void>
  revokeAllForUser(userId: string): Promise<void>
}

export class InMemoryRefreshTokenRepository implements RefreshTokenRepository {
  private tokens = new Map<string, RefreshToken>()

  async create(data: Omit<RefreshToken, 'createdAt'>) {
    const item: RefreshToken = { ...data, createdAt: new Date() }
    this.tokens.set(item.hash, item)
    return item
  }

  async findByHash(hash: string) {
    return this.tokens.get(hash) || null
  }

  async findValid(hash: string) {
    const t = this.tokens.get(hash)
    if (!t) return null
    if (t.revokedAt) return null
    if (t.expiresAt.getTime() < Date.now()) return null
    return t
  }

  async revoke(hash: string, reused?: boolean) {
    const t = this.tokens.get(hash)
    if (t && !t.revokedAt) {
      t.revokedAt = new Date()
      if (reused) t.reused = true
    }
  }

  async revokeAllForUser(userId: string) {
    for (const t of this.tokens.values()) if (t.userId === userId && !t.revokedAt) t.revokedAt = new Date()
  }
}
