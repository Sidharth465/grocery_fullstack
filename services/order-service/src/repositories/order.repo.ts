import { OrderModel } from '../models/order.models.js';
export const orderRepository = {
  create: (data: Record<string, unknown>) => OrderModel.create(data),
  find: (id: string) => OrderModel.findById(id).lean(),
  listUser: async (userId: string, page: number, limit: number) => { const [items, total] = await Promise.all([OrderModel.find({ userId }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), OrderModel.countDocuments({ userId })]); return { items, total }; },
  listAll: async (page: number, limit: number) => { const [items, total] = await Promise.all([OrderModel.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), OrderModel.countDocuments()]); return { items, total }; },
  updateStatus: (id: string, status: string) => OrderModel.findByIdAndUpdate(id, { status, $inc: { version: 1 } }, { new: true }).lean(),
};
