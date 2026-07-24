import {
  connectMongo,
  connectRedis,
  createLogger,
  registerGracefulShutdown,
} from '@grocery/shared';
import { config } from './config/index.js';
import { createApp } from './app.js';

const logger = createLogger('auth-service');

async function bootstrap() {
  await Promise.all([
    connectMongo({ uri: config.MONGO_URI, dbName: config.dbName }),
    connectRedis(config.REDIS_URL),
  ]);

  const app = createApp();
  const server = app.listen(config.port, () => {
    logger.info({ port: config.port }, 'Auth service listening');
  });

  registerGracefulShutdown(
    () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  );
}

bootstrap().catch((err) => {
  logger.error({ err }, 'Failed to start auth service');
  process.exit(1);
});
