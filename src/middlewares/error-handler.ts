import { NextFunction, Request, Response } from 'express'

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  if (res.headersSent) return
  const status = err.status || 500
  const body: any = { error: err.message || 'Internal Server Error' }
  res.status(status).json(body)
}
