/**
 * Roadmap controller — HTTP layer for decision tree navigation.
 */
const roadmapService = require('./roadmap.service');
const { success, error: sendError, notFound } = require('../../shared/responseHelper');
const { toCamelCase } = require('../../shared/caseConverter');

/**
 * POST /roadmap/next
 * Submit an answer (option index) and get the next step in the decision tree.
 */
async function next(req, res, next) {
  try {
    const { caseId, selectedOptionIndex } = req.body;
    const result = await roadmapService.nextStep(caseId, selectedOptionIndex);

    if (result.error) {
      return sendError(res, result.error, result.statusCode);
    }

    return success(res, toCamelCase(result));
  } catch (err) {
    next(err);
  }
}

/**
 * POST /roadmap/back
 * Go back one step in the decision tree history.
 */
async function back(req, res, nextFn) {
  try {
    const { caseId } = req.body;
    const result = await roadmapService.previousStep(caseId);

    if (result.error) {
      return sendError(res, result.error, result.statusCode);
    }

    return success(res, toCamelCase(result));
  } catch (err) {
    nextFn(err);
  }
}

/**
 * GET /roadmap/progress/:caseId
 * Get current progress and step for a case.
 */
async function getProgress(req, res, nextFn) {
  try {
    const { caseId } = req.params;
    const result = await roadmapService.getProgress(caseId);

    if (result.error) {
      return sendError(res, result.error, result.statusCode);
    }

    return success(res, toCamelCase(result));
  } catch (err) {
    nextFn(err);
  }
}

module.exports = { next, back, getProgress };
