/**
 * Intake module routes.
 */
const { Router } = require('express');
const controller = require('./intake.controller');
const { validateStart } = require('./intake.validation');

const router = Router();

// POST /intake/categories — returns all 6 categories
router.post('/categories', controller.getCategories);

// POST /intake/start — creates case, returns first step
router.post('/start', validateStart, controller.startCase);

module.exports = router;
