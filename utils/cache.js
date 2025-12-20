const { cacheHelper } = require('../config/redis');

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
      return null;
    }
    return await cacheHelper.get(key);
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
      return await callback();
    }

    // Try to get from cache
    const cached = await cacheHelper.get(key);
    if (cached !== null) {
      console.log(`📦 Cache HIT: ${key}`);
      return cached;
    }

    // Cache miss - compute value
    console.log(`🔄 Cache MISS: ${key}`);
    const value = await callback();

    // Store in cache
    await cacheHelper.set(key, value, minutes);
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
      return false;
    }
    return await cacheHelper.set(key, value, minutes);
  },

  /**
   * Forget (delete) a cache key
   * @param {string} key - Cache key to delete
   * @returns {Promise<boolean>} Success status
   */
  forget: async (key) => {
    if (!process.env.REDIS_ENABLED || process.env.REDIS_ENABLED !== 'true') {
      return false;
    }
    return await cacheHelper.delete(key);
  },

  /**
   * Check if cache key exists
   * @param {string} key - Cache key
   * @returns {Promise<boolean>} Whether key exists
   */
  has: async (key) => {
    if (!process.env.REDIS_ENABLED || process.env.REDIS_ENABLED !== 'true') {
      return false;
    }
    return await cacheHelper.exists(key);
  },

  /**
   * Clear cache with specific prefix
   * @param {string} prefix - Prefix to clear (default from env)
   * @returns {Promise<boolean>} Success status
   */
  flush: async (prefix = null) => {
    if (!process.env.REDIS_ENABLED || process.env.REDIS_ENABLED !== 'true') {
      return false;
    }
    return await cacheHelper.clear(prefix || process.env.CACHE_PREFIX || 'datanext_');
  },

  /**
   * Get remaining TTL for a key in seconds
   * @param {string} key - Cache key
   * @returns {Promise<number>} TTL in seconds (-1 if no expiry, -2 if key doesn't exist)
   */
  ttl: async (key) => {
    if (!process.env.REDIS_ENABLED || process.env.REDIS_ENABLED !== 'true') {
      return -2;
    }
    return await cacheHelper.getTTL(key);
  }
};

module.exports = cache;
