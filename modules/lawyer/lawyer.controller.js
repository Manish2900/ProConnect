/**
 * Lawyer verification controller.
 */
const lawyerService = require('./lawyer.service');
const { success, validationError } = require('../../shared/responseHelper');
const { toCamelCase } = require('../../shared/caseConverter');

/**
 * POST /lawyer/verify
 * Accepts bar_id and name, returns Bar Council verification result.
 */
async function verify(req, res, next) {
  try {
    const { barId, name } = req.body;
    const errors = [];

    if (!barId || typeof barId !== 'string') {
      errors.push({ field: 'barId', message: 'barId is required (string)' });
    }
    if (!name || typeof name !== 'string') {
      errors.push({ field: 'name', message: 'name is required (string)' });
    }

    if (errors.length > 0) {
      return validationError(res, errors);
    }

    const result = await lawyerService.verify(barId.trim(), name.trim());
    return success(res, toCamelCase(result));
  } catch (err) {
    next(err);
  }
}

module.exports = { verify };
