import { randomUUID } from 'node:crypto'

import { InMemoryRefreshTokenRepository, RefreshTokenRepository } from '../domain/repositories/refresh-token-repository.js'
import { User } from '../domain/entities/user.js'
import { signAccessToken, signRefreshToken, TokenPair } from '../utils/tokens.js'

export class AuthService {
  constructor(private refreshTokens: RefreshTokenRepository = new InMemoryRefreshTokenRepository()) {}

  async generateTokens(user: User): Promise<TokenPair> {
    const { token: accessToken, expiresAt: accessTokenExpiresAt } = signAccessToken({ sub: user.id })
    const { token: refreshToken, expiresAt: refreshTokenExpiresAt } = signRefreshToken({ sub: user.id, jti: randomUUID() })
    await this.refreshTokens.create({
      id: randomUUID(),
      userId: user.id,
      token: refreshToken,
      expiresAt: refreshTokenExpiresAt
    })
    return { accessToken, refreshToken, accessTokenExpiresAt, refreshTokenExpiresAt }
  }

  async rotateRefreshToken(oldToken: string, user: User): Promise<TokenPair> {
    const stored = await this.refreshTokens.findValid(oldToken)
    if (!stored || stored.userId !== user.id) {
      const err: any = new Error('InvalidRefreshToken')
      err.status = 401
      throw err
    }
    await this.refreshTokens.revoke(oldToken)
    return this.generateTokens(user)
  }

  async logout(refreshToken: string) {
    await this.refreshTokens.revoke(refreshToken)
  }

  async logoutAll(userId: string) {
    await this.refreshTokens.revokeAllForUser(userId)
  }
}
