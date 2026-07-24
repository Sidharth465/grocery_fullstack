import { z } from '@grocery/shared';
export const addressSchema = z.object({ name: z.string().min(1), phone: z.string().min(5), line1: z.string().min(1), line2: z.string().optional(), city: z.string().min(1), state: z.string().min(1), postalCode: z.string().min(1), country: z.string().default('IN') });
export const checkoutSchema = z.object({ deliveryAddress: addressSchema });
export const statusSchema = z.object({ status: z.enum(['PLACED', 'CONFIRMED', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']) });
