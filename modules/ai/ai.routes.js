/**
 * AI module routes.
 */
const { Router } = require('express');
const controller = require('./ai.controller');

const router = Router();

// POST /ai/consult — AI consultation with disclaimer
router.post('/consult', controller.consult);

module.exports = router;
