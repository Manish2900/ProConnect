/**
 * Intake controller — handles HTTP layer for intake endpoints.
 */
const intakeService = require('./intake.service');
const { success, created, error, notFound } = require('../../shared/responseHelper');
const { toCamelCase } = require('../../shared/caseConverter');

/**
 * POST /intake/categories
 * Returns all 6 categories with Lucide icon names.
 */
async function getCategories(req, res, next) {
  try {
    const categories = await intakeService.getCategories();
    return success(res, {
      categories: toCamelCase(categories),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /intake/start
 * Creates a case and returns the first roadmap step for the selected category.
 */
async function startCase(req, res, next) {
  try {
    const { categorySlug, userId } = req.body;
    const result = await intakeService.startCase(userId, categorySlug);

    if (result.error) {
      return error(res, result.error, result.statusCode);
    }

    return created(res, {
      case: toCamelCase(result.caseData),
      category: toCamelCase(result.category),
      currentStep: toCamelCase(result.firstStep),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getCategories, startCase };
