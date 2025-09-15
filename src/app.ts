import 'dotenv/config'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { randomUUID } from 'node:crypto'
import pino from 'pino'
import pinoHttp from 'pino-http'
import client from 'prom-client'

import { errorHandler } from './middlewares/error-handler.js'
import { rateLimiter } from './middlewares/rate-limit.js'
import { router } from './routes/index.js'

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  redact: ['req.headers.authorization', 'req.body.password', 'res.body.tokens', 'res.body.token']
})

const corsOrigins = (process.env.CORS_ORIGINS || '').split(',').filter(Boolean)

client.collectDefaultMetrics()

export function createApp() {
  const app = express()
  app.set('trust proxy', 1)

  app.use((req, _res, next) => {
    (req as any).id = randomUUID()
    next()
  })

  app.use(
    helmet()
  )

  if (corsOrigins.length) {
    app.use(cors({ origin: corsOrigins, credentials: true }))
  } else {
    app.use(cors({ origin: true, credentials: true })) // permissive in dev
  }

  app.use(express.json({ limit: process.env.BODY_LIMIT || '100kb' }))
  app.use(cookieParser())
  app.use(
    pinoHttp({
      logger,
      genReqId: (req: any) => (req as any).id,
      customLogLevel: (_req: any, res: any, err: any) => {
        if (err) return 'error'
        if (res.statusCode >= 500) return 'error'
        if (res.statusCode >= 400) return 'warn'
        return 'info'
      }
    })
  )
  app.use(morgan('dev'))
  app.use(rateLimiter)

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() })
  })

  app.get('/api/metrics', async (_req, res) => {
    res.set('Content-Type', client.register.contentType)
    res.end(await client.register.metrics())
  })

  app.use('/api', router)
  app.use(errorHandler)

  return app
}
