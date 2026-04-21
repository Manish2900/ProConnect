/**
 * Roadmap validation middleware.
 */
const { validationError } = require('../../shared/responseHelper');

function validateNext(req, res, next) {
  const { caseId, selectedOptionIndex } = req.body;
  const errors = [];

  if (!caseId || typeof caseId !== 'string') {
    errors.push({ field: 'caseId', message: 'caseId is required (UUID)' });
  }

  if (selectedOptionIndex === undefined || typeof selectedOptionIndex !== 'number') {
    errors.push({ field: 'selectedOptionIndex', message: 'selectedOptionIndex is required (number)' });
  }

  if (errors.length > 0) {
    return validationError(res, errors);
  }
  next();
}

function validateBack(req, res, next) {
  const { caseId } = req.body;
  if (!caseId || typeof caseId !== 'string') {
    return validationError(res, [{ field: 'caseId', message: 'caseId is required (UUID)' }]);
  }
  next();
}

function validateProgressParams(req, res, next) {
  const { caseId } = req.params;
  if (!caseId) {
    return validationError(res, [{ field: 'caseId', message: 'caseId param is required' }]);
  }
  next();
}

module.exports = { validateNext, validateBack, validateProgressParams };
