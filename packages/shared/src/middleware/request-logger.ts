import type { NextFunction, Request, Response } from 'express';
import type { Model } from 'mongoose';
import { createLogger } from '../logging/logger.js';

const logger = createLogger('request-logger');

export interface ApiLogDocument {
  requestId?: string;
  timestamp: Date;
  service: string;
  route: string;
  method: string;
  statusCode: number;
  durationMs: number;
  success: boolean;
  userId?: string | null;
  role?: string | null;
  ipHash?: string | null;
  userAgent?: string | null;
  errorCode?: string | null;
}

export function createRequestLogger(serviceName: string, ApiLogModel?: Model<ApiLogDocument>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    req.startTime = Date.now();

    res.on('finish', () => {
      const durationMs = Date.now() - (req.startTime ?? Date.now());
      const entry = {
        requestId: req.id,
        timestamp: new Date(),
        service: serviceName,
        route: req.originalUrl?.split('?')[0] ?? req.path,
        method: req.method,
        statusCode: res.statusCode,
        durationMs,
        success: res.statusCode < 400,
        userId: req.user?.sub ?? null,
        role: req.user?.role ?? null,
        userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : null,
        ip: req.ip,
      };

      logger.info(entry, 'request completed');

      if (ApiLogModel) {
        void ApiLogModel.create({
          requestId: entry.requestId,
          timestamp: entry.timestamp,
          service: entry.service,
          route: entry.route,
          method: entry.method,
          statusCode: entry.statusCode,
          durationMs: entry.durationMs,
          success: entry.success,
          userId: entry.userId,
          role: entry.role,
          userAgent: entry.userAgent,
          ipHash: entry.ip ? hashIp(entry.ip) : null,
        }).catch((err: unknown) => {
          logger.warn({ err }, 'failed to persist api log');
        });
      }
    });

    next();
  };
}

function hashIp(ip: string): string {
  // lightweight non-reversible-ish fingerprint for logs (not cryptographic privacy guarantee)
  let hash = 0;
  for (let i = 0; i < ip.length; i += 1) {
    hash = (hash << 5) - hash + ip.charCodeAt(i);
    hash |= 0;
  }
  return `ip_${Math.abs(hash)}`;
}
