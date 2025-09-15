import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '../../utils/tokens.js'
import { userService } from '../../container.js'

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    const err: any = new Error('Unauthorized')
    err.status = 401
    return next(err)
  }
  const token = header.substring(7)
  try {
    const decoded = verifyAccessToken(token) as any
  userService.getById(decoded.sub).then(user => {
      ;(req as any).user = user
      next()
    }).catch(next)
  } catch (e) {
    const err: any = new Error('InvalidToken')
    err.status = 401
    next(err)
  }
}
