import { z } from '@grocery/shared';
const id = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
export const productInputSchema = z.object({
  sku: z.string().min(1).transform((v) => v.toUpperCase()),
  name: z.string().min(1),
  slug: z.string().optional(),
  description: z.string().default(''),
  categoryId: id,
  price: z.coerce.number().min(0),
  mrp: z.coerce.number().min(0).optional().nullable(),
  currency: z.literal('INR').default('INR'),
  images: z.array(z.string().url()).default([]),
  unit: z.enum(['EA', 'G', 'KG', 'ML', 'L', 'PACK']),
  unitSize: z.coerce.number().min(0.001),
  stock: z.coerce.number().min(0).default(0),
  isActive: z.boolean().default(true),
  tags: z.array(z.string()).default([]),
});
export const categoryInputSchema = z.object({
  name: z.string().min(1),
  slug: z.string().optional(),
  description: z.string().default(''),
  imageUrl: z.string().url().nullable().optional().or(z.literal('')).transform((v) => v || null),
  isActive: z.boolean().default(true),
});
export const stockItemsSchema = z.object({ items: z.array(z.object({ productId: id, quantity: z.coerce.number().positive() })).min(1) });
export type ProductInput = z.infer<typeof productInputSchema>;
