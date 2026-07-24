import {
  connectMongo,
  connectRedis,
  createLogger,
  registerGracefulShutdown,
} from '@grocery/shared';
import { config } from './config/index.js';
import { createApp } from './app.js';

const logger = createLogger('product-service');

async function bootstrap() {
  await Promise.all([
    connectMongo({ uri: config.MONGO_URI, dbName: config.dbName }),
    connectRedis(config.REDIS_URL),
  ]);
  const server = createApp().listen(config.port, () =>
    logger.info({ port: config.port }, 'Product service listening'),
  );
  registerGracefulShutdown(
    () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  );
}

bootstrap().catch((err) => {
  logger.error({ err }, 'Failed to start product service');
  process.exit(1);
});
