import { InMemoryUserRepository } from './domain/repositories/user-repository.js'
import { InMemoryRefreshTokenRepository } from './domain/repositories/refresh-token-repository.js'
import { UserService } from './services/user-service.js'
import { AuthService } from './services/auth-service.js'

const userRepository = new InMemoryUserRepository()
const refreshTokenRepository = new InMemoryRefreshTokenRepository()

export const userService = new UserService(userRepository)
export const authService = new AuthService(refreshTokenRepository)
