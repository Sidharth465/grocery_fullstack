import { Types } from 'mongoose';
import { AddressModel, type AddressDocument } from '../models/address.model.js';

export type AddressInput = {
  label: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
};

function oid(id: string) {
  return new Types.ObjectId(id);
}

export const addressRepository = {
  listByUser: (userId: string) =>
    AddressModel.find({ userId: oid(userId) }).sort({ isDefault: -1, updatedAt: -1 }).exec(),

  findByIdForUser: (userId: string, id: string) =>
    AddressModel.findOne({ _id: oid(id), userId: oid(userId) }).exec(),

  countByUser: (userId: string) => AddressModel.countDocuments({ userId: oid(userId) }).exec(),

  create: (userId: string, data: AddressInput) =>
    AddressModel.create({
      userId: oid(userId),
      ...data,
      line2: data.line2 || null,
      country: data.country || 'IN',
    }),

  update: (userId: string, id: string, data: Partial<AddressInput>) =>
    AddressModel.findOneAndUpdate(
      { _id: oid(id), userId: oid(userId) },
      { $set: data },
      { new: true },
    ).exec(),

  delete: (userId: string, id: string) =>
    AddressModel.findOneAndDelete({ _id: oid(id), userId: oid(userId) }).exec(),

  clearDefault: (userId: string) =>
    AddressModel.updateMany({ userId: oid(userId), isDefault: true }, { $set: { isDefault: false } }).exec(),

  setDefault: async (userId: string, id: string): Promise<AddressDocument | null> => {
    await AddressModel.updateMany(
      { userId: oid(userId), isDefault: true },
      { $set: { isDefault: false } },
    ).exec();
    return AddressModel.findOneAndUpdate(
      { _id: oid(id), userId: oid(userId) },
      { $set: { isDefault: true } },
      { new: true },
    ).exec();
  },
};
