import { UserModel, type UserDocument } from '../models/user.model.js';

export class UserRepository {
  async findByEmail(email: string, withPassword = false): Promise<UserDocument | null> {
    const query = UserModel.findOne({ email: email.toLowerCase() });
    if (withPassword) query.select('+passwordHash');
    return query.exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return UserModel.findById(id).exec();
  }

  async create(data: {
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    phone?: string | null;
    role?: string;
  }): Promise<UserDocument> {
    return UserModel.create(data);
  }

  async updateById(
    id: string,
    data: Partial<{
      firstName: string;
      lastName: string;
      phone: string | null;
      role: string;
      lastLoginAt: Date;
      tokenVersion: number;
      passwordChangedAt: Date;
      status: string;
    }>,
  ): Promise<UserDocument | null> {
    return UserModel.findByIdAndUpdate(id, { $set: data }, { new: true }).exec();
  }

  async list(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      UserModel.find().sort({ createdAt: -1 }).skip(skip).limit(limit).exec(),
      UserModel.countDocuments().exec(),
    ]);
    return { items, total, page, limit };
  }

  async incrementTokenVersion(id: string): Promise<void> {
    await UserModel.findByIdAndUpdate(id, { $inc: { tokenVersion: 1 } }).exec();
  }
}

export const userRepository = new UserRepository();
