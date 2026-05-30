import Redis from 'ioredis';

let redisClient: Redis | null = null;
let redisAvailable = false;

try {
  const client = new Redis({
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: Number(process.env.REDIS_PORT) || 6379,
    lazyConnect: true,
    connectTimeout: 3000,
  });

  client.on('connect', () => {
    redisAvailable = true;
    console.log('[Redis] Connected');
  });

  client.on('error', () => {
    redisAvailable = false;
  });

  // Attempt connection (non-blocking)
  client.connect().catch(() => {
    console.warn('[Redis] Not available — running without cache. This is expected in dev environments without Redis.');
  });

  redisClient = client;
} catch {
  console.warn('[Redis] Initialization failed — cache disabled');
}

export { redisClient, redisAvailable };

export const cacheGet = async (key: string): Promise<string | null> => {
  if (!redisAvailable || !redisClient) return null;
  try { return await redisClient.get(key); }
  catch { return null; }
};

export const cacheSet = async (key: string, value: string, ttlSeconds = 3600): Promise<void> => {
  if (!redisAvailable || !redisClient) return;
  try { await redisClient.set(key, value, 'EX', ttlSeconds); }
  catch { /* silently skip */ }
};

export const cacheDel = async (key: string): Promise<void> => {
  if (!redisAvailable || !redisClient) return;
  try { await redisClient.del(key); }
  catch { /* silently skip */ }
};
