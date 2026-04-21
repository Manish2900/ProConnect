/**
 * Intake validation middleware.
 */
const { validationError } = require('../../shared/responseHelper');

function validateStart(req, res, next) {
  const { categorySlug, userId } = req.body;
  const errors = [];

  if (!categorySlug || typeof categorySlug !== 'string') {
    errors.push({ field: 'categorySlug', message: 'categorySlug is required and must be a string' });
  }

  if (!userId || typeof userId !== 'string') {
    errors.push({ field: 'userId', message: 'userId is required and must be a string (UUID)' });
  }

  if (errors.length > 0) {
    return validationError(res, errors);
  }

  next();
}

module.exports = { validateStart };
