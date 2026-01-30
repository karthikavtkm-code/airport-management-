const { createClient } = require('redis');
require('dotenv').config();

let isConnected = false;

const client = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    socket: {
        reconnectStrategy: (retries) => {
            if (retries > 5) {
                // Stop logging after 5 retries to avoid spam
                isConnected = false;
                return new Error('Redis reconnection failed after 5 retries');
            }
            return Math.min(retries * 100, 3000);
        }
    }
});

client.on('error', (err) => {
    if (isConnected) {
        console.error('Redis Client Error:', err.message);
    }
    isConnected = false;
});

client.on('connect', () => {
    console.log('Redis Client Connecting...');
});

client.on('ready', () => {
    console.log('✅ Redis Client Ready');
    isConnected = true;
});

client.on('end', () => {
    console.log('Redis client connection closed');
    isConnected = false;
});

// Initial connection
(async () => {
    try {
        await client.connect();
    } catch (err) {
        console.warn('⚠️ Redis not available. Caching disabled. Error:', err.message);
        isConnected = false;
    }
})();

/**
 * Get data from cache
 */
const getCache = async (key) => {
    if (!isConnected) return null;
    try {
        const data = await client.get(key);
        return data ? JSON.parse(data) : null;
    } catch (err) {
        // console.error(`Redis Get Error [${key}]:`, err);
        return null;
    }
};

/**
 * Set data to cache
 */
const setCache = async (key, data, ttl = 3600) => {
    if (!isConnected) return false;
    try {
        await client.set(key, JSON.stringify(data), { EX: ttl });
        return true;
    } catch (err) {
        // console.error(`Redis Set Error [${key}]:`, err);
        return false;
    }
};

/**
 * Delete data from cache
 */
const delCache = async (key) => {
    if (!isConnected) return false;
    try {
        await client.del(key);
        return true;
    } catch (err) {
        return false;
    }
};

/**
 * Delete keys by pattern
 */
const delCacheByPattern = async (pattern) => {
    if (!isConnected) return false;
    try {
        const keys = await client.keys(pattern);
        if (keys.length > 0) {
            await client.del(keys);
        }
        return true;
    } catch (err) {
        return false;
    }
};

module.exports = {
    client,
    getCache,
    setCache,
    delCache,
    delCacheByPattern,
    checkReady: () => isConnected
};
