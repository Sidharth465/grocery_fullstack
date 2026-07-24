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
import { categoryRouter, productRouter } from './routes/catalog.routes.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(requestIdMiddleware);
  app.use(...securityMiddleware(config.corsOrigins));
  app.use(
    createRateLimiter(config.RATE_LIMIT_WINDOW_MS, config.RATE_LIMIT_MAX, getRedis(), 'rl:product'),
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(sanitizeBody);
  app.use(createRequestLogger('product-service'));
  app.get('/health', (_req, res) =>
    sendSuccess(res, { service: 'product-service', status: 'healthy', redis: Boolean(getRedis()) }),
  );
  app.use('/products', productRouter);
  app.use('/categories', categoryRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
