import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import type { Role } from '../constants/index.js';
import { ERROR_CODES } from '../constants/index.js';
import { UnauthorizedError } from '../errors/AppError.js';
import type { AuthUser } from '../types/index.js';

export interface AccessTokenPayload extends AuthUser {
  iss?: string;
  aud?: string;
  iat?: number;
  exp?: number;
  jti?: string;
}

export function signAccessToken(
  payload: AuthUser,
  secret: string,
  expiresIn: string | number = '15m',
): string {
  return jwt.sign(
    {
      sub: payload.sub,
      role: payload.role,
      email: payload.email,
      ver: payload.ver,
    },
    secret,
    {
      expiresIn: expiresIn as jwt.SignOptions['expiresIn'],
      jwtid: crypto.randomUUID(),
    },
  );
}

export function verifyAccessToken(token: string, secret: string): AuthUser {
  try {
    const decoded = jwt.verify(token, secret) as jwt.JwtPayload;

    if (!decoded.sub || !decoded.role || !decoded.email) {
      throw new UnauthorizedError('Invalid access token', ERROR_CODES.TOKEN_INVALID);
    }

    return {
      sub: String(decoded.sub),
      role: decoded.role as Role,
      email: String(decoded.email),
      ver: typeof decoded.ver === 'number' ? decoded.ver : 0,
    };
  } catch (err) {
    if (err instanceof UnauthorizedError) throw err;
    if (err instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError('Access token expired', ERROR_CODES.TOKEN_EXPIRED);
    }
    throw new UnauthorizedError('Invalid access token', ERROR_CODES.TOKEN_INVALID);
  }
}

export function generateOpaqueToken(): string {
  return crypto.randomBytes(48).toString('base64url');
}

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}
