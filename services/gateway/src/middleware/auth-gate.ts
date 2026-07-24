import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError, verifyAccessToken } from '@grocery/shared';
import { config } from '../config/index.js';

const PUBLIC_PATHS: Array<{ method?: string; pattern: RegExp }> = [
  { method: 'POST', pattern: /^\/api\/v1\/auth\/(register|login|refresh)$/ },
  { method: 'GET', pattern: /^\/api\/v1\/products(\/[^/]+)?$/ },
  { method: 'GET', pattern: /^\/api\/v1\/categories(\/[^/]+)?$/ },
  { method: 'GET', pattern: /^\/api\/v1\/health$/ },
  { method: 'GET', pattern: /^\/health$/ },
];

function isPublic(method: string, path: string): boolean {
  return PUBLIC_PATHS.some((rule) => {
    if (rule.method && rule.method !== method) return false;
    return rule.pattern.test(path);
  });
}

export function authGate(req: Request, _res: Response, next: NextFunction): void {
  try {
    const path = req.originalUrl.split('?')[0] ?? req.path;

    if (isPublic(req.method, path)) {
      next();
      return;
    }

    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new UnauthorizedError('Missing access token');
    }

    const token = header.slice(7).trim();
    const user = verifyAccessToken(token, config.JWT_ACCESS_SECRET);

    req.user = user;
    req.headers['x-user-id'] = user.sub;
    req.headers['x-user-role'] = user.role;
    req.headers['x-user-email'] = user.email;
    req.headers['x-user-ver'] = String(user.ver);
    req.headers['x-internal-key'] = config.INTERNAL_API_KEY;
    if (req.id) req.headers['x-request-id'] = req.id;

    next();
  } catch (err) {
    next(err);
  }
}
