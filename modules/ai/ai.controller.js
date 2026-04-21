/**
 * AI Consultation controller.
 */
const aiService = require('./ai.service');
const { success, error: sendError, validationError } = require('../../shared/responseHelper');

/**
 * POST /ai/consult
 * Streams response with appended disclaimer.
 * Checks X-Simple-Mode header for text simplification.
 */
async function consult(req, res, next) {
  try {
    const { prompt, userId, caseId } = req.body;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return validationError(res, [{ field: 'prompt', message: 'prompt is required and must be a non-empty string' }]);
    }
    if (!userId || typeof userId !== 'string') {
      return validationError(res, [{ field: 'userId', message: 'userId is required' }]);
    }

    // Check simple mode header
    const simpleMode = req.headers['x-simple-mode'] === 'true';

    const result = await aiService.consult(userId, prompt.trim(), caseId || null, simpleMode);

    // Stream-style response: set chunked headers for future SSE upgrade
    res.setHeader('X-Disclaimer-Appended', 'true');
    res.setHeader('X-Simple-Mode-Active', String(simpleMode));

    return success(res, result);
  } catch (err) {
    next(err);
  }
}

module.exports = { consult };
