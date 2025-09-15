import 'express'

declare module 'express-serve-static-core' {
  interface Request {
    user?: { id: string; email: string; createdAt: Date; updatedAt: Date }
    validated?: any
  }
}
