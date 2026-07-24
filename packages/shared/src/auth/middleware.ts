import type { NextFunction, Request, Response } from 'express';
import { ROLES, type Role } from '../constants/index.js';
import { ForbiddenError, UnauthorizedError } from '../errors/AppError.js';
import { verifyAccessToken } from './jwt.js';
import type { AuthUser } from '../types/index.js';

declare global {
  namespace Express {
    interface Request {
      id?: string;
      user?: AuthUser;
      startTime?: number;
    }
  }
}

export interface AuthMiddlewareOptions {
  jwtSecret: string;
  internalApiKey?: string;
  /** When true, accept trusted gateway headers if internal key matches */
  trustGatewayHeaders?: boolean;
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

export function requireAuth(options: AuthMiddlewareOptions) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const internalKey = req.headers['x-internal-key'];
      const trusted =
        options.trustGatewayHeaders &&
        options.internalApiKey &&
        internalKey === options.internalApiKey &&
        req.headers['x-user-id'] &&
        req.headers['x-user-role'] &&
        req.headers['x-user-email'];

      if (trusted) {
        req.user = {
          sub: String(req.headers['x-user-id']),
          role: String(req.headers['x-user-role']) as Role,
          email: String(req.headers['x-user-email']),
          ver: Number(req.headers['x-user-ver'] ?? 0),
        };
        next();
        return;
      }

      const token = extractBearer(req);
      if (!token) {
        throw new UnauthorizedError('Missing access token');
      }

      req.user = verifyAccessToken(token, options.jwtSecret);
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError('Authentication required'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new ForbiddenError('Insufficient permissions'));
      return;
    }
    next();
  };
}

export function requireAdmin() {
  return requireRole(ROLES.ADMIN);
}

export function optionalAuth(options: AuthMiddlewareOptions) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const token = extractBearer(req);
      if (token) {
        req.user = verifyAccessToken(token, options.jwtSecret);
      }
      next();
    } catch {
      next();
    }
  };
}
