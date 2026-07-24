import { Types } from 'mongoose';
import { CartModel } from '../models/cart.model.js';

function oid(id: string) {
  return new Types.ObjectId(id);
}

export const cartRepository = {
  getOrCreate: (userId: string) =>
    CartModel.findOneAndUpdate(
      { userId: oid(userId) },
      { $setOnInsert: { userId: oid(userId), items: [], currency: 'INR', version: 0 } },
      { new: true, upsert: true },
    ).lean(),

  get: (userId: string) => CartModel.findOne({ userId: oid(userId) }).lean(),

  add: (userId: string, productId: string, sku: string, quantity: number) =>
    CartModel.findOneAndUpdate(
      { userId: oid(userId), 'items.productId': { $ne: oid(productId) } },
      {
        $push: {
          items: {
            productId: oid(productId),
            sku,
            quantity,
            addedAt: new Date(),
            updatedAt: new Date(),
          },
        },
        $inc: { version: 1 },
      },
      { new: true },
    ).lean(),

  setQuantity: (userId: string, productId: string, quantity: number) =>
    CartModel.findOneAndUpdate(
      { userId: oid(userId), 'items.productId': oid(productId) },
      {
        $set: { 'items.$.quantity': quantity, 'items.$.updatedAt': new Date() },
        $inc: { version: 1 },
      },
      { new: true },
    ).lean(),

  remove: (userId: string, productId: string) =>
    CartModel.findOneAndUpdate(
      { userId: oid(userId) },
      { $pull: { items: { productId: oid(productId) } }, $inc: { version: 1 } },
      { new: true },
    ).lean(),

  clear: (userId: string) =>
    CartModel.findOneAndUpdate(
      { userId: oid(userId) },
      { $set: { items: [] }, $inc: { version: 1 } },
      { new: true, upsert: true },
    ).lean(),
};
