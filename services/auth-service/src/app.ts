import express from 'express';
import {
  createRateLimiter,
  createRequestLogger,
  errorHandler,
  getRedis,
  notFoundHandler,
  requestIdMiddleware,
  sanitizeBody,
  securityMiddleware,
} from '@grocery/shared';
import { config } from './config/index.js';
import { authRouter } from './routes/auth.routes.js';
import { addressRouter } from './routes/address.routes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(requestIdMiddleware);
  app.use(...securityMiddleware(config.corsOrigins));
  app.use(
    createRateLimiter(config.RATE_LIMIT_WINDOW_MS, config.RATE_LIMIT_MAX, getRedis(), 'rl:auth'),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(sanitizeBody);
  app.use(createRequestLogger('auth-service'));

  app.get('/health', (_req, res) => {
    res.json({
      success: true,
      message: 'OK',
      data: { service: 'auth-service', status: 'healthy', redis: Boolean(getRedis()) },
    });
  });

  app.use('/auth', authRouter);
  app.use('/addresses', addressRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
