import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import type { Redis } from 'ioredis';
import type { RequestHandler } from 'express';
import { TooManyRequestsError } from '../errors/AppError.js';

export function securityMiddleware(corsOrigins: string[]): RequestHandler[] {
  return [
    helmet(),
    cors({
      origin: corsOrigins.length > 0 ? corsOrigins : true,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-request-id', 'x-internal-key'],
    }),
  ];
}

export function createRateLimiter(
  windowMs: number,
  max: number,
  redis?: Redis | null,
  prefix = 'rl',
): RequestHandler {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    ...(redis
      ? {
          store: new RedisStore({
            sendCommand: (...args: string[]) =>
              redis.call(args[0]!, ...args.slice(1)) as Promise<number>,
            prefix: `${prefix}:`,
          }),
        }
      : {}),
    handler: (_req, _res, next) => {
      next(new TooManyRequestsError());
    },
  });
}

/** Strip MongoDB operators / dotted keys from plain objects to reduce NoSQL injection risk */
export function sanitizeObject<T>(input: T): T {
  if (input === null || input === undefined) return input;
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeObject(item)) as T;
  }
  if (typeof input === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
      if (key.startsWith('$') || key.includes('.')) continue;
      result[key] = sanitizeObject(value);
    }
    return result as T;
  }
  return input;
}

export function sanitizeBody(
  req: { body?: unknown },
  _res: unknown,
  next: (err?: unknown) => void,
): void {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  next();
}
