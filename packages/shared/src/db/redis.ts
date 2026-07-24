import { Redis } from 'ioredis';
import type { Redis as RedisClient } from 'ioredis';
import { createLogger } from '../logging/logger.js';

const logger = createLogger('redis');

let client: RedisClient | null = null;

export async function connectRedis(url = 'redis://127.0.0.1:6379'): Promise<RedisClient> {
  if (client) return client;

  client = new Redis(url, {
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    lazyConnect: true,
  });

  client.on('error', (err: Error) => {
    logger.error({ err }, 'Redis error');
  });

  await client.connect();
  await client.ping();
  logger.info('Redis connected');
  return client;
}

export function getRedis(): RedisClient | null {
  return client;
}

export function requireRedis(): RedisClient {
  if (!client) {
    throw new Error('Redis has not been connected. Call connectRedis() during bootstrap.');
  }
  return client;
}

export async function disconnectRedis(): Promise<void> {
  if (!client) return;
  await client.quit();
  client = null;
  logger.info('Redis disconnected');
}

export class CacheService {
  constructor(
    private readonly redis: RedisClient,
    private readonly prefix: string,
  ) {}

  private key(key: string): string {
    return `${this.prefix}:${key}`;
  }

  async get<T>(key: string): Promise<T | null> {
    const raw = await this.redis.get(this.key(key));
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    await this.redis.set(this.key(key), JSON.stringify(value), 'EX', ttlSeconds);
  }

  async del(...keys: string[]): Promise<void> {
    if (keys.length === 0) return;
    await this.redis.del(...keys.map((k) => this.key(k)));
  }

  async delByPattern(pattern: string): Promise<void> {
    const match = this.key(pattern);
    let cursor = '0';
    do {
      const [next, keys] = await this.redis.scan(cursor, 'MATCH', match, 'COUNT', 100);
      cursor = next;
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
    } while (cursor !== '0');
  }
}

export function createCache(prefix: string): CacheService {
  return new CacheService(requireRedis(), prefix);
}
