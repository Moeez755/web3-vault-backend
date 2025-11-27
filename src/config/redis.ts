import Redis from 'ioredis';
import config from './index';

const redis = new Redis({
  host: config.redisHost,
  port: config.redisPort,
  maxRetriesPerRequest: null,
  retryStrategy: () => null, // Don't retry if Redis unavailable
  lazyConnect: true, // Don't connect immediately
});

redis.on('connect', () => {
  console.log('✓ Redis connected');
});

redis.on('error', (error) => {
  // Silently ignore Redis errors for development
  if (config.nodeEnv === 'development') {
    // Don't spam console with Redis errors
  } else {
    console.error('Redis connection error:', error);
  }
});

export default redis;
