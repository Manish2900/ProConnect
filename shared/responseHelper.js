/**
 * Standardized JSON response helpers.
 * Enforces consistent API envelope across all modules.
 */

function success(res, data, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
  });
}

function created(res, data) {
  return success(res, data, 201);
}

function error(res, message, statusCode = 500, details = null) {
  const body = {
    success: false,
    error: { message, statusCode },
  };
  if (details) body.error.details = details;
  return res.status(statusCode).json(body);
}

function validationError(res, errors) {
  return error(res, 'Validation failed', 422, errors);
}

function notFound(res, entity = 'Resource') {
  return error(res, `${entity} not found`, 404);
}

module.exports = { success, created, error, validationError, notFound };
