/**
 * Centralized Logging Utility
 * Usage: const logger = require('./utils/logger')('MODULE_NAME');
 *
 * Example:
 * const logger = require('./utils/logger')('DATABASE');
 * logger.info('Connected to database');
 * logger.error('Connection failed');
 */

/**
 * Create a logger instance for a specific module
 * @param {string} moduleName - Name of the module (e.g., 'REDIS', 'CACHE', 'DATABASE')
 * @returns {Object} Logger object with methods: info, success, error, warn, debug
 */
function createLogger(moduleName) {
  const timestamp = () => new Date().toLocaleTimeString();

  return {
    /**
     * Info level - General information
     * @param {string} msg - Message to log
     */
    info: (msg) => {
      console.log(`ℹ️  [${moduleName}-INFO]   ${timestamp()} - ${msg}`);
    },

    /**
     * Success level - Successful operations
     * @param {string} msg - Message to log
     */
    success: (msg) => {
      console.log(`✅ [${moduleName}-SUCCESS] ${timestamp()} - ${msg}`);
    },

    /**
     * Error level - Errors and exceptions
     * @param {string} msg - Message to log
     */
    error: (msg) => {
      console.error(`❌ [${moduleName}-ERROR]  ${timestamp()} - ${msg}`);
    },

    /**
     * Warning level - Warnings
     * @param {string} msg - Message to log
     */
    warn: (msg) => {
      console.warn(`⚠️  [${moduleName}-WARN]   ${timestamp()} - ${msg}`);
    },

    /**
     * Debug level - Debug information
     * @param {string} msg - Message to log
     */
    debug: (msg) => {
      // Only log debug if DEBUG environment variable is set
      if (process.env.DEBUG === 'true' || process.env.NODE_ENV === 'development') {
        console.log(`🔍 [${moduleName}-DEBUG]  ${timestamp()} - ${msg}`);
      }
    },

    /**
     * Log database query
     * @param {string} query - SQL query
     * @param {number} duration - Duration in ms
     */
    query: (query, duration) => {
      console.log(`📊 [${moduleName}-QUERY]  ${timestamp()} - ${query.substring(0, 100)}... (${duration}ms)`);
    },

    /**
     * Log cache operation
     * @param {string} type - Operation type (SET, GET, DEL, etc.)
     * @param {string} key - Cache key
     * @param {string} status - Status (HIT, MISS, OK, etc.)
     */
    cache: (type, key, status) => {
      console.log(`💾 [${moduleName}-CACHE]  ${timestamp()} - ${type} ${key} → ${status}`);
    },

    /**
     * Log HTTP request
     * @param {string} method - HTTP method
     * @param {string} path - Request path
     * @param {number} statusCode - Response status code
     * @param {number} duration - Duration in ms
     */
    http: (method, path, statusCode, duration) => {
      const statusIcon = statusCode >= 200 && statusCode < 300 ? '✅' : statusCode >= 400 ? '❌' : '⚠️';
      console.log(`${statusIcon} [${moduleName}-HTTP]   ${timestamp()} - ${method} ${path} ${statusCode} (${duration}ms)`);
    },

    /**
     * Log command execution
     * @param {string} command - Command name
     * @param {string} args - Command arguments
     * @param {string} result - Command result
     */
    command: (command, args, result) => {
      console.log(`🔌 [${moduleName}-CMD]    ${timestamp()} - ${command} ${args} → ${result}`);
    },

    /**
     * Log performance metrics
     * @param {string} operation - Operation name
     * @param {number} duration - Duration in ms
     */
    perf: (operation, duration) => {
      const icon = duration < 100 ? '⚡' : duration < 500 ? '⏱️' : '🐢';
      console.log(`${icon} [${moduleName}-PERF]   ${timestamp()} - ${operation} (${duration}ms)`);
    },

    /**
     * Log security event
     * @param {string} event - Security event description
     * @param {string} details - Event details
     */
    security: (event, details) => {
      console.log(`🔐 [${moduleName}-SEC]    ${timestamp()} - ${event}: ${details}`);
    },

    /**
     * Log client connection
     * @param {string} clientId - Client identifier
     * @param {string} action - Connection action (connected/disconnected)
     */
    client: (clientId, action) => {
      const icon = action === 'connected' ? '✅' : '❌';
      console.log(`${icon} [${moduleName}-CLIENT] ${timestamp()} - Client #${clientId} ${action}`);
    },

    /**
     * Log server status
     * @param {string} status - Status message
     * @param {Object} details - Additional details
     */
    server: (status, details = {}) => {
      const detailsStr = Object.entries(details).map(([k, v]) => `${k}=${v}`).join(', ');
      console.log(`🚀 [${moduleName}-SERVER] ${timestamp()} - ${status} ${detailsStr ? `(${detailsStr})` : ''}`);
    }
  };
}

module.exports = createLogger;
