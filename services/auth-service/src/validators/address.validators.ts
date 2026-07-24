import { z } from 'zod';

export const addressBodySchema = z.object({
  label: z.enum(['Home', 'Work', 'Other']).default('Home'),
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(8).max(20),
  line1: z.string().trim().min(1).max(200),
  line2: z.string().trim().max(200).optional().nullable(),
  city: z.string().trim().min(1).max(80),
  state: z.string().trim().min(1).max(80),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'PIN code must be 6 digits'),
  country: z.string().trim().length(2).default('IN'),
  isDefault: z.boolean().optional(),
});

export const addressUpdateSchema = addressBodySchema.partial().refine(
  (v) => Object.keys(v).length > 0,
  { message: 'At least one field is required' },
);
