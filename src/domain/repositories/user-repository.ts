import { User } from '../entities/user.js'

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>
  findById(id: string): Promise<User | null>
  create(data: Omit<User, 'createdAt' | 'updatedAt'>): Promise<User>
  update(user: User): Promise<User>
}

export class InMemoryUserRepository implements UserRepository {
  private users = new Map<string, User>()

  async findByEmail(email: string) {
    for (const u of this.users.values()) if (u.email === email) return u
    return null
  }

  async findById(id: string) {
    return this.users.get(id) || null
  }

  async create(data: Omit<User, 'createdAt' | 'updatedAt'>) {
    const now = new Date()
    const user: User = { ...data, createdAt: now, updatedAt: now }
    this.users.set(user.id, user)
    return user
  }

  async update(user: User) {
    user.updatedAt = new Date()
    this.users.set(user.id, user)
    return user
  }
}
