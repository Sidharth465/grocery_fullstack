import { loadEnv, parseCorsOrigins, z } from '@grocery/shared';

const env = loadEnv({
  AUTH_PORT: z.coerce.number().default(4001),
  AUTH_DB_NAME: z.string().default('grocery_auth'),
  REFRESH_TOKEN_TTL: z.string().default('7d'),
});

export const config = {
  ...env,
  port: env.AUTH_PORT,
  dbName: env.AUTH_DB_NAME,
  corsOrigins: parseCorsOrigins(env.CORS_ORIGINS),
};

export type AuthConfig = typeof config;
