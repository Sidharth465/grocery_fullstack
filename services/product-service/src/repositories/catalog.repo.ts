import { CategoryModel, ProductModel } from '../models/catalog.models.js';
import type { FilterQuery } from 'mongoose';

export const catalogRepository = {
  createCategory: (data: Record<string, unknown>) => CategoryModel.create(data),
  listCategories: () => CategoryModel.find({ isActive: true }).sort({ name: 1 }).lean(),
  findCategory: (id: string) => CategoryModel.findOne({ _id: id, isActive: true }).lean(),
  createProduct: (data: Record<string, unknown>) => ProductModel.create(data),
  findProduct: (id: string, activeOnly = true) => ProductModel.findOne({ _id: id, ...(activeOnly ? { isActive: true } : {}) }).lean(),
  updateProduct: (id: string, data: Record<string, unknown>) => ProductModel.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean(),
  listProducts: async (filter: FilterQuery<unknown>, page: number, limit: number) => {
    const [items, total] = await Promise.all([ProductModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), ProductModel.countDocuments(filter)]);
    return { items, total };
  },
  bulkInsert: (docs: Record<string, unknown>[]) => ProductModel.insertMany(docs, { ordered: false }),
  adjustStock: async (items: Array<{ productId: string; quantity: number }>, direction: 1 | -1) => {
    const result = [];
    for (const item of items) {
      const filter = direction === -1 ? { _id: item.productId, isActive: true, stock: { $gte: item.quantity } } : { _id: item.productId, isActive: true };
      const product = await ProductModel.findOneAndUpdate(filter, { $inc: { stock: direction * item.quantity } }, { new: true }).lean();
      if (!product) throw new Error(`Stock update failed for ${item.productId}`);
      result.push(product);
    }
    return result;
  },
};
