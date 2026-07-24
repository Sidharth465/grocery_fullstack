import { loadEnv, parseCorsOrigins, z } from '@grocery/shared';
const env = loadEnv({ PRODUCT_PORT: z.coerce.number().default(4002), PRODUCT_DB_NAME: z.string().default('grocery_product') });
export const config = { ...env, port: env.PRODUCT_PORT, dbName: env.PRODUCT_DB_NAME, corsOrigins: parseCorsOrigins(env.CORS_ORIGINS) };
