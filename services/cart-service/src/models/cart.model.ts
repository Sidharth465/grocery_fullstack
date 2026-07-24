import { Schema, model, type InferSchemaType, type Types } from 'mongoose';
const cartSchema = new Schema({ userId: { type: Schema.Types.ObjectId, required: true, unique: true, index: true }, items: [{ productId: { type: Schema.Types.ObjectId, required: true }, sku: { type: String, required: true }, quantity: { type: Number, required: true, min: 1, max: 99 }, addedAt: { type: Date, default: Date.now }, updatedAt: { type: Date, default: Date.now } }], currency: { type: String, default: 'INR' }, version: { type: Number, default: 0 } }, { timestamps: true, versionKey: false });
export type CartDocument = InferSchemaType<typeof cartSchema> & { _id: Types.ObjectId };
export const CartModel = model('Cart', cartSchema);
