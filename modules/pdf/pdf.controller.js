/**
 * PDF Summarizer controller.
 */
const pdfService = require('./pdf.service');
const { success, created, error: sendError, validationError, notFound } = require('../../shared/responseHelper');

/**
 * POST /pdf/upload
 * Upload a PDF file for analysis. Returns job_id.
 */
async function upload(req, res, next) {
  try {
    if (!req.file) {
      return validationError(res, [{ field: 'file', message: 'PDF file is required. Use field name "file".' }]);
    }

    const userId = req.body.userId;
    if (!userId) {
      return validationError(res, [{ field: 'userId', message: 'userId is required' }]);
    }

    const caseId = req.body.caseId || null;

    const result = await pdfService.uploadAndProcess(userId, req.file, caseId);
    return created(res, result);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /pdf/status/:id
 * Returns job status and progress.
 */
async function getStatus(req, res, next) {
  try {
    const { id } = req.params;
    const result = await pdfService.getStatus(id);

    if (result.error) {
      return sendError(res, result.error, result.statusCode);
    }

    return success(res, result);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /pdf/result/:id
 * Returns completed analysis result with sections.
 */
async function getResult(req, res, next) {
  try {
    const { id } = req.params;
    const result = await pdfService.getResult(id);

    if (result.error) {
      return sendError(res, result.error, result.statusCode);
    }

    return success(res, result);
  } catch (err) {
    next(err);
  }
}

module.exports = { upload, getStatus, getResult };
