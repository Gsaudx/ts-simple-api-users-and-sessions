import { Router } from 'express'

import { UserController } from '../controllers/user-controller.js'
import { requireAuth } from '../middlewares/auth/require-auth.js'

const controller = new UserController()

export const usersRouter = Router()

usersRouter.get('/me', requireAuth, controller.me)
