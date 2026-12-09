import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

redis.on('connect', () => console.log('Redis connected'));
redis.on('error', (err) => console.error('Redis error:', err.message));

const BLACKLIST_PREFIX = 'bl:jwt:';

export async function blacklistToken(token, ttlSeconds) {
  if (ttlSeconds <= 0) return;
  await redis.set(`${BLACKLIST_PREFIX}${token}`, '1', 'EX', ttlSeconds);
}

export async function isTokenBlacklisted(token) {
  const result = await redis.exists(`${BLACKLIST_PREFIX}${token}`);
  return result === 1;
}

export default redis;