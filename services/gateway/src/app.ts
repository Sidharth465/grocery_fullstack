import express from 'express';
import {
  createRateLimiter,
  createRequestLogger,
  errorHandler,
  getRedis,
  notFoundHandler,
  requestIdMiddleware,
  securityMiddleware,
} from '@grocery/shared';
import { config } from './config/index.js';
import { authGate } from './middleware/auth-gate.js';
import { registerProxies } from './config/routes.js';
import { ApiLogModel } from './models/api-log.model.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(requestIdMiddleware);
  app.use(...securityMiddleware(config.corsOrigins));
  app.use(
    createRateLimiter(config.RATE_LIMIT_WINDOW_MS, config.RATE_LIMIT_MAX, getRedis(), 'rl:gateway'),
  );
  app.use(createRequestLogger('gateway', ApiLogModel));

  app.get(['/health', '/api/v1/health'], (_req, res) => {
    res.json({
      success: true,
      message: 'OK',
      data: { service: 'gateway', status: 'healthy', redis: Boolean(getRedis()) },
    });
  });

  app.use(authGate);
  registerProxies(app);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
