const { createClient } = require('redis');
require('dotenv').config();

let redisClient = null;
let isConnected = false;

async function initRedis() {
  try {
    redisClient = createClient({
      socket: {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: process.env.REDIS_PORT || 6379,
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            console.error('❌ Max Redis reconnection attempts reached');
            return new Error('Redis max retries exceeded');
          }
          return retries * 50;
        }
      },
      password: process.env.REDIS_PASSWORD || undefined,
      database: process.env.REDIS_DB || 0,
      legacyMode: false
    });

    redisClient.on('error', (err) => {
      console.error('❌ Redis error:', err.message);
      isConnected = false;
    });

    redisClient.on('connect', () => {
      console.log('✅ Redis connected successfully');
      isConnected = true;
    });

    redisClient.on('ready', () => {
      console.log('✅ Redis is ready to use');
      isConnected = true;
    });

    if (process.env.REDIS_ENABLED === 'true') {
      await redisClient.connect();
    }
  } catch (err) {
    console.error('❌ Failed to initialize Redis:', err.message);
    console.warn('⚠️ Application will continue with in-memory sessions');
    isConnected = false;
  }
}

// Initialize Redis connection
if (process.env.REDIS_ENABLED === 'true') {
  initRedis();
}

// Cache helper functions
const cacheHelper = {
  // Get value from cache
  get: async (key) => {
    try {
      const value = await redisClient.get(key);
      return value ? JSON.parse(value) : null;
    } catch (err) {
      console.error('Cache get error:', err.message);
      return null;
    }
  },

  // Set value in cache with expiration (default 1 hour = 3600 seconds)
  set: async (key, value, expiresIn = 3600) => {
    try {
      await redisClient.setEx(key, expiresIn, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error('Cache set error:', err.message);
      return false;
    }
  },

  // Delete cache key
  delete: async (key) => {
    try {
      await redisClient.del(key);
      return true;
    } catch (err) {
      console.error('Cache delete error:', err.message);
      return false;
    }
  },

  // Clear all cache with specific prefix
  clear: async (prefix = process.env.CACHE_PREFIX || 'datanext_') => {
    try {
      const pattern = `${prefix}*`;
      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) {
        await redisClient.del(keys);
        console.log(`✅ Cleared ${keys.length} cache keys`);
      }
      return true;
    } catch (err) {
      console.error('Cache clear error:', err.message);
      return false;
    }
  },

  // Check if key exists
  exists: async (key) => {
    try {
      const result = await redisClient.exists(key);
      return result === 1;
    } catch (err) {
      console.error('Cache exists error:', err.message);
      return false;
    }
  },

  // Get remaining TTL for a key
  getTTL: async (key) => {
    try {
      return await redisClient.ttl(key);
    } catch (err) {
      console.error('Cache getTTL error:', err.message);
      return -2;
    }
  }
};

module.exports = {
  redisClient,
  cacheHelper,
  getRedisClient: () => redisClient,
  isRedisConnected: () => isConnected
};
