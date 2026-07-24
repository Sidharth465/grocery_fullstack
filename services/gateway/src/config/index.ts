import { loadEnv, parseCorsOrigins, z } from '@grocery/shared';

const env = loadEnv({
  GATEWAY_PORT: z.coerce.number().default(4000),
  GATEWAY_DB_NAME: z.string().default('grocery_gateway'),
  AUTH_SERVICE_URL: z.string().url(),
  PRODUCT_SERVICE_URL: z.string().url(),
  CART_SERVICE_URL: z.string().url(),
  ORDER_SERVICE_URL: z.string().url(),
});

export const config = {
  ...env,
  port: env.GATEWAY_PORT,
  dbName: env.GATEWAY_DB_NAME,
  corsOrigins: parseCorsOrigins(env.CORS_ORIGINS),
};
