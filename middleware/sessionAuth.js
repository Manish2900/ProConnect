const session = require('express-session');
const config = require('../config/env');

/**
 * Session middleware.
 * Uses Redis store when available, falls back to in-memory for development.
 * Redis store is attached AFTER connection attempt in server.js.
 */
function sessionAuth(redisClient) {
  const sessionConfig = {
    secret: config.session.secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: config.nodeEnv === 'production',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: 'lax',
    },
  };

  // Use Redis store when client is available and connected
  if (redisClient) {
    const RedisStore = require('connect-redis').default;
    sessionConfig.store = new RedisStore({
      client: redisClient,
      prefix: 'proconnect:sess:',
    });
    console.log('  📦 Session store: Redis');
  } else {
    console.log('  📦 Session store: In-memory (dev only — not for production)');
  }

  return session(sessionConfig);
}

module.exports = sessionAuth;
