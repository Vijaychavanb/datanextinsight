const { cacheHelper } = require('../config/redis');
const createLogger = require('./logger');
const logger = createLogger('CACHE');

/**
 * Cache utility wrapper for consistent cache operations
 * Usage examples:
 *
 * // Cache a query result for 1 hour
 * const blogs = await cache.remember('blogs:all', 3600, async () => {
 *   return await Blog.findAll();
 * });
 *
 * // Get from cache or return null
 * const data = await cache.get('blogs:latest');
 *
 * // Set with custom key and expiration
 * await cache.put('blogs:featured', blogs, 7200);
 *
 * // Forget specific cache key
 * await cache.forget('blogs:all');
 */

const cache = {
  /**
   * Get value from cache
   * @param {string} key - Cache key
   * @returns {Promise<any>} Cached value or null
   */
  get: async (key) => {
    if (!process.env.REDIS_ENABLED || process.env.REDIS_ENABLED !== 'true') {
      logger.warn(`GET ${key} - Redis disabled, returning null`);
      return null;
    }
    logger.info(`GET ${key}`);
    const result = await cacheHelper.get(key);
    if (result) {
      logger.success(`GET ${key} - HIT`);
    } else {
      logger.warn(`GET ${key} - MISS`);
    }
    return result;
  },

  /**
   * Remember pattern: get from cache or compute and cache
   * @param {string} key - Cache key
   * @param {number} minutes - Cache duration in seconds
   * @param {Function} callback - Function to call if cache miss
   * @returns {Promise<any>} Cached or computed value
   */
  remember: async (key, minutes, callback) => {
    if (!process.env.REDIS_ENABLED || process.env.REDIS_ENABLED !== 'true') {
      logger.warn(`REMEMBER ${key} - Redis disabled, computing value`);
      return await callback();
    }

    logger.info(`REMEMBER ${key}`);

    // Try to get from cache
    const cached = await cacheHelper.get(key);
    if (cached !== null) {
      logger.success(`REMEMBER ${key} - HIT (expires in ${minutes}s)`);
      return cached;
    }

    // Cache miss - compute value
    logger.warn(`REMEMBER ${key} - MISS, computing...`);
    const value = await callback();

    // Store in cache
    const saved = await cacheHelper.set(key, value, minutes);
    if (saved) {
      logger.success(`REMEMBER ${key} - Cached for ${minutes}s`);
    } else {
      logger.error(`REMEMBER ${key} - Failed to cache value`);
    }
    return value;
  },

  /**
   * Put value in cache with expiration
   * @param {string} key - Cache key
   * @param {any} value - Value to cache
   * @param {number} minutes - Cache duration in seconds (default 3600 = 1 hour)
   * @returns {Promise<boolean>} Success status
   */
  put: async (key, value, minutes = 3600) => {
    if (!process.env.REDIS_ENABLED || process.env.REDIS_ENABLED !== 'true') {
      logger.warn(`PUT ${key} - Redis disabled, not caching`);
      return false;
    }
    logger.info(`PUT ${key} (${minutes}s)`);
    const result = await cacheHelper.set(key, value, minutes);
    if (result) {
      logger.success(`PUT ${key} - OK`);
    } else {
      logger.error(`PUT ${key} - Failed`);
    }
    return result;
  },

  /**
   * Forget (delete) a cache key
   * @param {string} key - Cache key to delete
   * @returns {Promise<boolean>} Success status
   */
  forget: async (key) => {
    if (!process.env.REDIS_ENABLED || process.env.REDIS_ENABLED !== 'true') {
      logger.warn(`FORGET ${key} - Redis disabled`);
      return false;
    }
    logger.info(`FORGET ${key}`);
    const result = await cacheHelper.delete(key);
    if (result) {
      logger.success(`FORGET ${key} - OK`);
    } else {
      logger.error(`FORGET ${key} - Failed`);
    }
    return result;
  },

  /**
   * Check if cache key exists
   * @param {string} key - Cache key
   * @returns {Promise<boolean>} Whether key exists
   */
  has: async (key) => {
    if (!process.env.REDIS_ENABLED || process.env.REDIS_ENABLED !== 'true') {
      logger.warn(`HAS ${key} - Redis disabled, returning false`);
      return false;
    }
    logger.debug(`HAS ${key}`);
    const result = await cacheHelper.exists(key);
    logger.debug(`HAS ${key} - ${result ? 'YES' : 'NO'}`);
    return result;
  },

  /**
   * Clear cache with specific prefix
   * @param {string} prefix - Prefix to clear (default from env)
   * @returns {Promise<boolean>} Success status
   */
  flush: async (prefix = null) => {
    if (!process.env.REDIS_ENABLED || process.env.REDIS_ENABLED !== 'true') {
      logger.warn('FLUSH - Redis disabled, not flushing');
      return false;
    }
    const flushPrefix = prefix || process.env.CACHE_PREFIX || 'datanext_';
    logger.info(`FLUSH ${flushPrefix}`);
    const result = await cacheHelper.clear(flushPrefix);
    if (result) {
      logger.success(`FLUSH ${flushPrefix} - OK`);
    } else {
      logger.error(`FLUSH ${flushPrefix} - Failed`);
    }
    return result;
  },

  /**
   * Get remaining TTL for a key in seconds
   * @param {string} key - Cache key
   * @returns {Promise<number>} TTL in seconds (-1 if no expiry, -2 if key doesn't exist)
   */
  ttl: async (key) => {
    if (!process.env.REDIS_ENABLED || process.env.REDIS_ENABLED !== 'true') {
      logger.warn(`TTL ${key} - Redis disabled`);
      return -2;
    }
    logger.debug(`TTL ${key}`);
    const ttl = await cacheHelper.getTTL(key);
    logger.debug(`TTL ${key} - ${ttl}s`);
    return ttl;
  }
};

module.exports = cache;
