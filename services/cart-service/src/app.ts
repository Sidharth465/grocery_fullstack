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
  sendSuccess,
} from '@grocery/shared';
import { config } from './config/index.js';
import { cartRouter } from './routes/cart.routes.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(requestIdMiddleware);
  app.use(...securityMiddleware(config.corsOrigins));
  app.use(
    createRateLimiter(config.RATE_LIMIT_WINDOW_MS, config.RATE_LIMIT_MAX, getRedis(), 'rl:cart'),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(sanitizeBody);
  app.use(createRequestLogger('cart-service'));
  app.get('/health', (_req, res) =>
    sendSuccess(res, { service: 'cart-service', status: 'healthy', redis: Boolean(getRedis()) }),
  );
  app.use('/cart', cartRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
