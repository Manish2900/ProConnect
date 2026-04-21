const { error: sendError } = require('../shared/responseHelper');

/**
 * Global error handler middleware.
 * Catches all errors from routes/controllers and sends a consistent response.
 */
function errorHandler(err, req, res, _next) {
  // Log full error in development
  if (process.env.NODE_ENV === 'development') {
    console.error('❌ Error:', err);
  } else {
    console.error('❌ Error:', err.message);
  }

  // Multer file-size errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return sendError(res, 'File too large', 413);
  }

  // Multer unexpected field errors
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return sendError(res, 'Unexpected file field', 400);
  }

  // JSON parse errors
  if (err.type === 'entity.parse.failed') {
    return sendError(res, 'Invalid JSON in request body', 400);
  }

  const statusCode = err.statusCode || 500;
  const message = statusCode === 500
    ? 'Internal server error'
    : err.message;

  return sendError(res, message, statusCode);
}

module.exports = errorHandler;
