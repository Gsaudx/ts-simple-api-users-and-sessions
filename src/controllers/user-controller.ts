import { Request, Response, NextFunction } from 'express'

import { userService } from '../container.js'

export class UserController {
  constructor(private users = userService) {}

  me = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user
      const data = await this.users.getById(user.id)
      res.json({ user: data })
    } catch (err) {
      next(err)
    }
  }
}
