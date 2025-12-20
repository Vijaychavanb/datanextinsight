const { createClient } = require('redis');
require('dotenv').config();
const createLogger = require('../utils/logger');
const logger = createLogger('REDIS');

let redisClient = null;
let isConnected = false;

async function initRedis() {
  logger.info('Initializing Redis connection...');
  try {
    redisClient = createClient({
      socket: {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: process.env.REDIS_PORT || 6379,
        reconnectStrategy: (retries) => {
          logger.warn(`Redis reconnect attempt ${retries + 1}/10`);
          if (retries > 10) {
            logger.error('Max Redis reconnection attempts reached');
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
      logger.error(`Connection error: ${err.message}`);
      isConnected = false;
    });

    redisClient.on('connect', () => {
      logger.success('Connected to Redis');
      isConnected = true;
    });

    redisClient.on('ready', () => {
      logger.success('Redis is ready to use');
      isConnected = true;
    });

    redisClient.on('reconnecting', () => {
      logger.info('Attempting to reconnect to Redis...');
    });

    if (process.env.REDIS_ENABLED === 'true') {
      logger.info(`Connecting to Redis at ${process.env.REDIS_HOST}:${process.env.REDIS_PORT}...`);
      await redisClient.connect();
      logger.success('Redis initialization complete');
    } else {
      logger.warn('Redis is disabled in environment');
    }
  } catch (err) {
    logger.error(`Initialization failed: ${err.message}`);
    logger.warn('Application will continue with in-memory sessions');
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
      logger.debug(`GET ${key}`);
      const value = await redisClient.get(key);
      if (value) {
        logger.debug(`GET ${key} - HIT`);
        return JSON.parse(value);
      }
      logger.debug(`GET ${key} - MISS`);
      return null;
    } catch (err) {
      logger.error(`GET ${key} failed: ${err.message}`);
      return null;
    }
  },

  // Set value in cache with expiration (default 1 hour = 3600 seconds)
  set: async (key, value, expiresIn = 3600) => {
    try {
      logger.debug(`SET ${key} (expires in ${expiresIn}s)`);
      await redisClient.setEx(key, expiresIn, JSON.stringify(value));
      logger.debug(`SET ${key} - OK`);
      return true;
    } catch (err) {
      logger.error(`SET ${key} failed: ${err.message}`);
      return false;
    }
  },

  // Delete cache key
  delete: async (key) => {
    try {
      logger.debug(`DEL ${key}`);
      await redisClient.del(key);
      logger.debug(`DEL ${key} - OK`);
      return true;
    } catch (err) {
      logger.error(`DEL ${key} failed: ${err.message}`);
      return false;
    }
  },

  // Clear all cache with specific prefix
  clear: async (prefix = process.env.CACHE_PREFIX || 'datanext_') => {
    try {
      logger.info(`Clearing cache with prefix: ${prefix}`);
      const pattern = `${prefix}*`;
      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) {
        await redisClient.del(keys);
        logger.success(`Cleared ${keys.length} cache keys`);
      } else {
        logger.info(`No cache keys found with prefix: ${prefix}`);
      }
      return true;
    } catch (err) {
      logger.error(`Clear cache failed: ${err.message}`);
      return false;
    }
  },

  // Check if key exists
  exists: async (key) => {
    try {
      logger.debug(`EXISTS ${key}`);
      const result = await redisClient.exists(key);
      logger.debug(`EXISTS ${key} - ${result === 1 ? 'YES' : 'NO'}`);
      return result === 1;
    } catch (err) {
      logger.error(`EXISTS ${key} failed: ${err.message}`);
      return false;
    }
  },

  // Get remaining TTL for a key
  getTTL: async (key) => {
    try {
      logger.debug(`TTL ${key}`);
      const ttl = await redisClient.ttl(key);
      logger.debug(`TTL ${key} - ${ttl}s`);
      return ttl;
    } catch (err) {
      logger.error(`TTL ${key} failed: ${err.message}`);
      return -1;
    }
  }
};

module.exports = {
  redisClient,
  cacheHelper,
  getRedisClient: () => redisClient,
  isRedisConnected: () => isConnected
};
