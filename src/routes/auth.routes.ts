import { Router } from 'express'

import { AuthController } from '../controllers/auth-controller.js'
import { validate } from '../middlewares/validation/validate.js'
import { signupSchema, loginSchema, refreshSchema } from '../dtos/auth.js'
import { requireAuth } from '../middlewares/auth/require-auth.js'

const controller = new AuthController()

export const authRouter = Router()

authRouter.post('/signup', validate(signupSchema), controller.signup)
authRouter.post('/login', validate(loginSchema), controller.login)

authRouter.post('/refresh', requireAuth, validate(refreshSchema), controller.refresh)

authRouter.post('/logout', validate(refreshSchema), controller.logout)

authRouter.post('/logout-all', requireAuth, controller.logoutAll)
