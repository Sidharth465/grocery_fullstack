import { loadEnv, parseCorsOrigins, z } from '@grocery/shared';
const env = loadEnv({ CART_PORT: z.coerce.number().default(4003), CART_DB_NAME: z.string().default('grocery_cart'), PRODUCT_SERVICE_URL: z.string().url() });
export const config = { ...env, port: env.CART_PORT, dbName: env.CART_DB_NAME, corsOrigins: parseCorsOrigins(env.CORS_ORIGINS) };
