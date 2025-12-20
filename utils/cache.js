const { cacheHelper } = require('../config/redis');
const createLogger = require('./logger');
const logger = createLogger('CACHE');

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

    const cached = await cacheHelper.get(key);
    if (cached !== null) {
      return cached;
    }

    const value = await callback();
    const saved = await cacheHelper.set(key, value, minutes);
    if (!saved) {
      logger.error(`Failed to cache: ${key}`);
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
      return false;
    }
    const result = await cacheHelper.set(key, value, minutes);
    if (!result) {
      logger.error(`Failed to cache: ${key}`);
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
      return false;
    }
    const result = await cacheHelper.delete(key);
    if (!result) {
      logger.error(`Failed to delete cache: ${key}`);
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
    const flushPrefix = prefix || process.env.CACHE_PREFIX || 'datanext_';
    const result = await cacheHelper.clear(flushPrefix);
    if (!result) {
      logger.error(`Failed to flush cache: ${flushPrefix}`);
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
      return -2;
    }
    return await cacheHelper.getTTL(key);
  }
};

module.exports = cache;
