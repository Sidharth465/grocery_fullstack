import { loadEnv, parseCorsOrigins, z } from '@grocery/shared';
const env = loadEnv({ ORDER_PORT: z.coerce.number().default(4004), ORDER_DB_NAME: z.string().default('grocery_order'), CART_SERVICE_URL: z.string().url(), PRODUCT_SERVICE_URL: z.string().url() });
export const config = { ...env, port: env.ORDER_PORT, dbName: env.ORDER_DB_NAME, corsOrigins: parseCorsOrigins(env.CORS_ORIGINS) };
