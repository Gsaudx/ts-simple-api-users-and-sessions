import { AnyZodObject } from 'zod'
import { Request, Response, NextFunction } from 'express'

export function validate(schema: AnyZodObject) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const data = ['POST', 'PUT', 'PATCH'].includes(req.method) ? req.body : req.query
    const result = schema.safeParse(data)
    if (!result.success) {
      const err: any = new Error('ValidationError')
      err.status = 422
      err.details = result.error.flatten()
      return next(err)
    }
    Object.assign(req, { validated: result.data })
    next()
  }
}
