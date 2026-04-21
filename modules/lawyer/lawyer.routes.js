/**
 * Lawyer module routes.
 */
const { Router } = require('express');
const controller = require('./lawyer.controller');

const router = Router();

// POST /lawyer/verify — verify lawyer credentials
router.post('/verify', controller.verify);

module.exports = router;
