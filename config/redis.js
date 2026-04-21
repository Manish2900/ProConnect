const { createClient } = require('redis');
const config = require('./env');

let redisClient = null;
let redisAvailable = false;

/**
 * Attempt to connect to Redis.
 * Returns the client if successful, null if Redis isn't available.
 * Does NOT throw — server can operate without Redis (sessions fall back to in-memory).
 */
async function connectRedis() {
  try {
    redisClient = createClient({
      url: config.redis.url,
      socket: {
        connectTimeoutMs: 3000,
        reconnectStrategy: (retries) => {
          if (retries > 3) {
            console.warn('⚠️  Redis: max reconnect attempts reached. Running without Redis.');
            return false; // Stop retrying
          }
          return Math.min(retries * 500, 3000);
        },
      },
    });

    redisClient.on('error', () => {
      // Suppress repeated error logs — handled by reconnect strategy
    });

    await redisClient.connect();
    redisAvailable = true;
    console.log('✅ Redis connected');
    return redisClient;
  } catch (err) {
    console.warn('⚠️  Redis unavailable — sessions will use in-memory store.');
    redisClient = null;
    redisAvailable = false;
    return null;
  }
}

function getRedisClient() {
  return redisAvailable ? redisClient : null;
}

function isRedisAvailable() {
  return redisAvailable;
}

module.exports = { connectRedis, getRedisClient, isRedisAvailable };
