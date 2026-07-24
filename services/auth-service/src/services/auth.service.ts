import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import {
  ConflictError,
  ERROR_CODES,
  ForbiddenError,
  NotFoundError,
  ROLES,
  UnauthorizedError,
  generateOpaqueToken,
  hashToken,
  signAccessToken,
} from '@grocery/shared';
import { config } from '../config/index.js';
import { userRepository } from '../repositories/user.repo.js';
import { refreshTokenRepository } from '../repositories/refresh-token.repo.js';
import { writeAuditLog } from '../repositories/audit.repo.js';
import type { LoginInput, RegisterInput } from '../validators/auth.validators.js';
import type { UserDocument } from '../models/user.model.js';

function parseDurationToMs(value: string): number {
  const match = /^(\d+)([smhd])$/.exec(value);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const amount = Number(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000,
  };
  return amount * (multipliers[unit!] ?? 86_400_000);
}

function toPublicUser(user: UserDocument) {
  return {
    id: user._id.toString(),
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone ?? null,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export class AuthService {
  private async issueTokens(
    user: UserDocument,
    meta?: { userAgent?: string | null; ip?: string | null; parentJti?: string | null; familyId?: string },
  ) {
    const accessToken = signAccessToken(
      {
        sub: user._id.toString(),
        role: user.role as 'USER' | 'ADMIN',
        email: user.email,
        ver: user.tokenVersion,
      },
      config.JWT_ACCESS_SECRET,
      config.ACCESS_TOKEN_TTL,
    );

    const rawRefresh = generateOpaqueToken();
    const familyId = meta?.familyId ?? crypto.randomUUID();
    const jti = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + parseDurationToMs(config.REFRESH_TOKEN_TTL));

    await refreshTokenRepository.create({
      userId: user._id.toString(),
      familyId,
      tokenHash: hashToken(rawRefresh),
      jti,
      parentJti: meta?.parentJti ?? null,
      expiresAt,
      userAgent: meta?.userAgent ?? null,
      ip: meta?.ip ?? null,
    });

    return {
      accessToken,
      refreshToken: rawRefresh,
      expiresIn: config.ACCESS_TOKEN_TTL,
      tokenType: 'Bearer' as const,
    };
  }

  async register(
    input: RegisterInput,
    meta: { requestId?: string; userAgent?: string | null; ip?: string | null },
  ) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw new ConflictError('Email already registered', ERROR_CODES.USER_EXISTS);
    }

    const passwordHash = await bcrypt.hash(input.password, config.BCRYPT_COST);
    const user = await userRepository.create({
      email: input.email.toLowerCase(),
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone ?? null,
      role: ROLES.USER,
    });

    const tokens = await this.issueTokens(user, meta);

    void writeAuditLog({
      requestId: meta.requestId,
      actor: { userId: user._id.toString(), role: user.role, type: 'USER' },
      action: 'USER_REGISTERED',
      resource: { type: 'User', id: user._id.toString() },
      outcome: 'SUCCESS',
    });

    return { user: toPublicUser(user), ...tokens };
  }

  async login(
    input: LoginInput,
    meta: { requestId?: string; userAgent?: string | null; ip?: string | null },
  ) {
    const user = await userRepository.findByEmail(input.email, true);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password', ERROR_CODES.INVALID_CREDENTIALS);
    }

    if (user.status === 'SUSPENDED') {
      throw new ForbiddenError('Account is suspended', ERROR_CODES.USER_SUSPENDED);
    }

    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Invalid email or password', ERROR_CODES.INVALID_CREDENTIALS);
    }

    await userRepository.updateById(user._id.toString(), { lastLoginAt: new Date() });
    const tokens = await this.issueTokens(user, meta);

    void writeAuditLog({
      requestId: meta.requestId,
      actor: { userId: user._id.toString(), role: user.role, type: 'USER' },
      action: 'USER_LOGIN',
      resource: { type: 'User', id: user._id.toString() },
      outcome: 'SUCCESS',
    });

    return { user: toPublicUser(user), ...tokens };
  }

  async refresh(
    rawRefreshToken: string,
    meta: { requestId?: string; userAgent?: string | null; ip?: string | null },
  ) {
    const tokenHash = hashToken(rawRefreshToken);
    const existing = await refreshTokenRepository.findByHash(tokenHash);

    if (!existing) {
      throw new UnauthorizedError('Invalid refresh token', ERROR_CODES.TOKEN_INVALID);
    }

    if (existing.status !== 'ACTIVE') {
      await refreshTokenRepository.revokeFamily(existing.familyId, 'ROTATION_REUSE');
      void writeAuditLog({
        requestId: meta.requestId,
        actor: { userId: existing.userId.toString(), type: 'USER' },
        action: 'REFRESH_TOKEN_REUSE',
        resource: { type: 'RefreshToken', id: existing._id.toString() },
        outcome: 'FAILURE',
        reasonCode: ERROR_CODES.TOKEN_REUSE_DETECTED,
      });
      throw new UnauthorizedError(
        'Refresh token reuse detected. Please login again.',
        ERROR_CODES.TOKEN_REUSE_DETECTED,
      );
    }

    if (existing.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedError('Refresh token expired', ERROR_CODES.TOKEN_EXPIRED);
    }

    const user = await userRepository.findById(existing.userId.toString());
    if (!user || user.status === 'SUSPENDED') {
      throw new UnauthorizedError('User not found or suspended', ERROR_CODES.UNAUTHORIZED);
    }

    await refreshTokenRepository.markUsed(existing._id.toString());

    const tokens = await this.issueTokens(user, {
      ...meta,
      familyId: existing.familyId,
      parentJti: existing.jti,
    });

    return { user: toPublicUser(user), ...tokens };
  }

  async logout(rawRefreshToken: string, requestId?: string) {
    const tokenHash = hashToken(rawRefreshToken);
    const existing = await refreshTokenRepository.findByHash(tokenHash);
    if (existing) {
      await refreshTokenRepository.revokeFamily(existing.familyId, 'LOGOUT');
      void writeAuditLog({
        requestId,
        actor: { userId: existing.userId.toString(), type: 'USER' },
        action: 'USER_LOGOUT',
        resource: { type: 'RefreshTokenFamily', id: existing.familyId },
        outcome: 'SUCCESS',
      });
    }
    return { loggedOut: true };
  }

  async logoutAll(userId: string, requestId?: string) {
    await refreshTokenRepository.revokeAllForUser(userId, 'LOGOUT');
    await userRepository.incrementTokenVersion(userId);
    void writeAuditLog({
      requestId,
      actor: { userId, type: 'USER' },
      action: 'USER_LOGOUT_ALL',
      resource: { type: 'User', id: userId },
      outcome: 'SUCCESS',
    });
    return { loggedOut: true };
  }

  async getMe(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError('User not found');
    return toPublicUser(user);
  }

  async updateMe(
    userId: string,
    data: { firstName?: string; lastName?: string; phone?: string | null },
  ) {
    const user = await userRepository.updateById(userId, data);
    if (!user) throw new NotFoundError('User not found');
    return toPublicUser(user);
  }

  async listUsers(page: number, limit: number) {
    const result = await userRepository.list(page, limit);
    return {
      items: result.items.map(toPublicUser),
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / result.limit),
      },
    };
  }

  async updateRole(targetUserId: string, role: string, actorId: string, requestId?: string) {
    const user = await userRepository.updateById(targetUserId, { role });
    if (!user) throw new NotFoundError('User not found');

    void writeAuditLog({
      requestId,
      actor: { userId: actorId, role: ROLES.ADMIN, type: 'USER' },
      action: 'USER_ROLE_UPDATED',
      resource: { type: 'User', id: targetUserId },
      outcome: 'SUCCESS',
      metadata: { role },
    });

    return toPublicUser(user);
  }
}

export const authService = new AuthService();
