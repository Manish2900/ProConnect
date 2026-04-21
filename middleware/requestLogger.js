const morgan = require('morgan');

/**
 * Request logger middleware.
 * Uses 'dev' format in development, 'combined' for production.
 */
function requestLogger() {
  const format = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';
  return morgan(format);
}

module.exports = requestLogger;
