import { Schema, model, type InferSchemaType, type Types } from 'mongoose';

const categorySchema = new Schema({ name: { type: String, required: true, trim: true }, slug: { type: String, required: true, unique: true, lowercase: true }, description: { type: String, default: '' }, imageUrl: { type: String, default: null }, isActive: { type: Boolean, default: true } }, { timestamps: true });
const productSchema = new Schema({
  sku: { type: String, required: true, unique: true, uppercase: true, trim: true }, name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true }, description: { type: String, default: '' },
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true }, price: { type: Number, required: true, min: 0 },
  mrp: { type: Number, min: 0, default: null }, currency: { type: String, default: 'INR' }, images: { type: [String], default: [] },
  unit: { type: String, enum: ['EA', 'G', 'KG', 'ML', 'L', 'PACK'], required: true }, unitSize: { type: Number, required: true, min: 0.001 },
  stock: { type: Number, required: true, min: 0, default: 0 }, isActive: { type: Boolean, default: true }, tags: { type: [String], default: [] },
}, { timestamps: true });
const auditSchema = new Schema({ timestamp: { type: Date, default: Date.now }, requestId: { type: String, default: null }, service: { type: String, default: 'product-service' }, actor: { userId: { type: Schema.Types.ObjectId, default: null }, role: { type: String, default: null }, type: { type: String, enum: ['USER', 'SERVICE', 'SYSTEM'], required: true } }, action: { type: String, required: true }, resource: { type: { type: String, required: true }, id: { type: String, default: null } }, outcome: { type: String, enum: ['SUCCESS', 'FAILURE'], required: true }, reasonCode: { type: String, default: null }, metadata: { type: Map, of: String, default: {} } });
productSchema.index({ categoryId: 1, isActive: 1 }); productSchema.index({ name: 'text', tags: 'text' });
export const CategoryModel = model('Category', categorySchema); export const ProductModel = model('Product', productSchema); export const AuditLogModel = model('AuditLog', auditSchema);
export type ProductDocument = InferSchemaType<typeof productSchema> & { _id: Types.ObjectId };
