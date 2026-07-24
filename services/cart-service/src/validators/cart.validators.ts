import { z } from '@grocery/shared';
const productId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid product id');
export const addItemSchema = z.object({ productId, quantity: z.coerce.number().int().min(1).max(99) });
export const quantitySchema = z.object({ quantity: z.coerce.number().int().min(1).max(99) });
