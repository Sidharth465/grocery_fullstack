import mongoose from 'mongoose';
import { createLogger } from '../logging/logger.js';
import { disconnectRedis } from './redis.js';

const logger = createLogger('database');

export interface ConnectOptions {
  uri: string;
  dbName: string;
  maxRetries?: number;
}

export async function connectMongo({
  uri,
  dbName,
  maxRetries = 5,
}: ConnectOptions): Promise<typeof mongoose> {
  mongoose.set('strictQuery', true);

  let attempt = 0;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    try {
      await mongoose.connect(uri, { dbName });
      logger.info({ dbName }, 'MongoDB connected');
      return mongoose;
    } catch (err) {
      attempt += 1;
      logger.error({ err, attempt, dbName }, 'MongoDB connection failed');
      if (attempt >= maxRetries) throw err;
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
}

export async function disconnectMongo(): Promise<void> {
  await mongoose.disconnect();
  logger.info('MongoDB disconnected');
}

export function registerGracefulShutdown(serverClose?: () => Promise<void> | void): void {
  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'Shutting down');
    try {
      if (serverClose) await serverClose();
      await Promise.allSettled([disconnectMongo(), disconnectRedis()]);
      process.exit(0);
    } catch (err) {
      logger.error({ err }, 'Error during shutdown');
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}
