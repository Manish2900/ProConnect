/**
 * Roadmap module routes.
 */
const { Router } = require('express');
const controller = require('./roadmap.controller');
const { validateNext, validateBack, validateProgressParams } = require('./roadmap.validation');

const router = Router();

// POST /roadmap/next — submit answer, get next step (decision tree traversal)
router.post('/next', validateNext, controller.next);

// POST /roadmap/back — go back one step
router.post('/back', validateBack, controller.back);

// GET /roadmap/progress/:caseId — get current progress + history
router.get('/progress/:caseId', validateProgressParams, controller.getProgress);

module.exports = router;
