import 'dotenv/config'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'

import { errorHandler } from './middlewares/error-handler.js'
import { rateLimiter } from './middlewares/rate-limit.js'
import { router } from './routes/index.js'

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(express.json());
  app.use(morgan('dev'));
  app.use(rateLimiter);
  app.use('/api', router);
  app.use(errorHandler);

  return app;
}
