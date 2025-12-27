const sinon = require('sinon');
const path = require('path');

const dbMock = {
    query: async (queryText, params) => {
        const q = (queryText || '').toString().toUpperCase();

        if (q.includes('COUNT(') || q.includes('COUNT DISTINCT') || q.includes('COUNT(DISTINCT')) {
            return [[{ total: 0 }]];
        }

        if (q.includes('WHERE BLOGS.SLUG')) {
            return [[]];
        }

        if (q.trim().startsWith('SELECT')) {
            return [[]];
        }

        return [{ affectedRows: 0 }];
    }
};

const redisMock = {
    redisClient: {
        get: async () => null,
        setEx: async () => true,
        exists: async () => false,
        incr: async () => 1,
        expire: async () => true,
        scan: async () => ({ cursor: 0, keys: [] }),
        del: async () => true,
        flushDb: async () => true
    }
};

const cacheMock = {
    has: async () => false,
    get: async () => null,
    set: async () => true,
    forget: async () => true,
    remember: async (key, ttl, callback) => {
        // always execute the callback and return its result (don't cache during tests)
        return await callback();
    }
};

const dbPath = path.resolve(__dirname, '..', 'config', 'database.js');
const redisPath = path.resolve(__dirname, '..', 'config', 'redis.js');
const cachePath = path.resolve(__dirname, '..', 'utils', 'cache.js');

require.cache[dbPath] = {
    id: dbPath,
    filename: dbPath,
    loaded: true,
    exports: dbMock
};

require.cache[redisPath] = {
    id: redisPath,
    filename: redisPath,
    loaded: true,
    exports: Object.assign({}, redisMock, { isRedisConnected: () => false })
};

require.cache[cachePath] = {
    id: cachePath,
    filename: cachePath,
    loaded: true,
    exports: cacheMock
};

// expose sinon globally for tests
global.sinon = sinon;
