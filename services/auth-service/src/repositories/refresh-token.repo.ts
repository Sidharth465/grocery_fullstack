import { RefreshTokenModel, type RefreshTokenDocument } from '../models/refresh-token.model.js';

export class RefreshTokenRepository {
  async create(data: {
    userId: string;
    familyId: string;
    tokenHash: string;
    jti: string;
    parentJti?: string | null;
    expiresAt: Date;
    userAgent?: string | null;
    ip?: string | null;
  }): Promise<RefreshTokenDocument> {
    return RefreshTokenModel.create(data);
  }

  async findByHash(tokenHash: string): Promise<RefreshTokenDocument | null> {
    return RefreshTokenModel.findOne({ tokenHash }).exec();
  }

  async markUsed(id: string): Promise<RefreshTokenDocument | null> {
    return RefreshTokenModel.findByIdAndUpdate(
      id,
      { $set: { status: 'USED', usedAt: new Date() } },
      { new: true },
    ).exec();
  }

  async revokeFamily(familyId: string, reason: string): Promise<void> {
    await RefreshTokenModel.updateMany(
      { familyId, status: { $in: ['ACTIVE', 'USED'] } },
      {
        $set: {
          status: 'REVOKED',
          revokedAt: new Date(),
          revokeReason: reason,
        },
      },
    ).exec();
  }

  async revokeByHash(tokenHash: string, reason: string): Promise<void> {
    await RefreshTokenModel.updateOne(
      { tokenHash, status: 'ACTIVE' },
      {
        $set: {
          status: 'REVOKED',
          revokedAt: new Date(),
          revokeReason: reason,
        },
      },
    ).exec();
  }

  async revokeAllForUser(userId: string, reason: string): Promise<void> {
    await RefreshTokenModel.updateMany(
      { userId, status: 'ACTIVE' },
      {
        $set: {
          status: 'REVOKED',
          revokedAt: new Date(),
          revokeReason: reason,
        },
      },
    ).exec();
  }
}

export const refreshTokenRepository = new RefreshTokenRepository();
