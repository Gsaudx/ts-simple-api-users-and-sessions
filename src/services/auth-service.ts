import { randomUUID } from 'node:crypto'

import { InMemoryRefreshTokenRepository, RefreshTokenRepository } from '../domain/repositories/refresh-token-repository.js'
import { User } from '../domain/entities/user.js'
import { signAccessToken, signRefreshToken, TokenPair } from '../utils/tokens.js'
import { sha256 } from '../utils/hash.js'

export class AuthService {
  constructor(private refreshTokens: RefreshTokenRepository = new InMemoryRefreshTokenRepository()) { }

  async generateTokens(user: User, meta?: { ip?: string; userAgent?: string }): Promise<TokenPair> {
    const { token: accessToken, expiresAt: accessTokenExpiresAt } = signAccessToken({ sub: user.id })
    const { token: refreshToken, expiresAt: refreshTokenExpiresAt } = signRefreshToken({ sub: user.id, jti: randomUUID() })
    const hash = sha256(refreshToken)
    await this.refreshTokens.create({
      id: randomUUID(),
      userId: user.id,
      hash,
      expiresAt: refreshTokenExpiresAt,
      ip: meta?.ip,
      userAgent: meta?.userAgent
    })
    return { accessToken, refreshToken, accessTokenExpiresAt, refreshTokenExpiresAt }
  }

  async rotateRefreshToken(oldToken: string, user: User, meta?: { ip?: string; userAgent?: string }): Promise<TokenPair> {
    const oldHash = sha256(oldToken)
    const stored = await this.refreshTokens.findByHash(oldHash)
    if (!stored || stored.userId !== user.id) {
      const err: any = new Error('InvalidRefreshToken')
      err.status = 401
      throw err
    }
    if (stored.revokedAt) {
      // Reuse detected
      await this.refreshTokens.revokeAllForUser(user.id)
      const err: any = new Error('RefreshTokenReuseDetected')
      err.status = 401
      throw err
    }
    await this.refreshTokens.revoke(oldHash)
    return this.generateTokens(user, meta)
  }

  async logout(refreshToken: string) {
    const hash = sha256(refreshToken)
    await this.refreshTokens.revoke(hash)
  }

  async logoutAll(userId: string) {
    await this.refreshTokens.revokeAllForUser(userId)
  }
}
