import { randomUUID } from 'node:crypto'

import { InMemoryUserRepository, UserRepository } from '../domain/repositories/user-repository.js'
import { hashPassword, verifyPassword } from '../utils/password.js'

export class UserService {
  constructor(private users: UserRepository = new InMemoryUserRepository()) { }

  async create(email: string, password: string) {
    const existing = await this.users.findByEmail(email)
    if (existing) {
      const err: any = new Error('EmailInUse')
      err.status = 409
      throw err
    }

    const passwordHash = await hashPassword(password)
    const user = await this.users.create({ id: randomUUID(), email, passwordHash })
    return { id: user.id, email: user.email, createdAt: user.createdAt, updatedAt: user.updatedAt }
  }

  async validateCredentials(email: string, password: string) {
    const user = await this.users.findByEmail(email)
    if (!user) return null
    const ok = await verifyPassword(user.passwordHash, password)
    if (!ok) return null
    return user
  }

  async getById(id: string) {
    const user = await this.users.findById(id)
    if (!user) {
      const err: any = new Error('UserNotFound')
      err.status = 404
      throw err
    }
    return { id: user.id, email: user.email, createdAt: user.createdAt, updatedAt: user.updatedAt }
  }
}
