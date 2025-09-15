import { Request, Response, NextFunction } from 'express'

import { authService, userService } from '../container.js'
import { LoginDTO, RefreshDTO, SignupDTO } from '../dtos/auth.js'

export class AuthController {
  constructor(private users = userService, private auth = authService) {}

  signup = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.validated as SignupDTO
      const user = await this.users.create(email, password)
      res.status(201).json({ user })
    } catch (err) {
      next(err)
    }
  }

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.validated as LoginDTO
      const user = await this.users.validateCredentials(email, password)
      if (!user) {
        const e: any = new Error('InvalidCredentials')
        e.status = 401
        throw e
      }
      const tokens = await this.auth.generateTokens(user)
      res.json({ user: { id: user.id, email: user.email, createdAt: user.createdAt, updatedAt: user.updatedAt }, tokens })
    } catch (err) {
      next(err)
    }
  }

  refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.validated as RefreshDTO
      const user = (req as any).user
      const tokens = await this.auth.rotateRefreshToken(refreshToken, user)
      res.json({ tokens })
    } catch (err) {
      next(err)
    }
  }

  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.validated as RefreshDTO
      await this.auth.logout(refreshToken)
      res.status(204).send()
    } catch (err) {
      next(err)
    }
  }

  logoutAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user
      await this.auth.logoutAll(user.id)
      res.status(204).send()
    } catch (err) {
      next(err)
    }
  }
}
