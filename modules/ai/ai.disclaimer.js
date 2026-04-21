/**
 * AI disclaimer middleware.
 * Appends the soft-redirect disclaimer to every AI response.
 * This is NOT a hard block — users can still proceed.
 */
const { AI_DISCLAIMER } = require('../../shared/constants');

/**
 * Append disclaimer to a response string.
 * @param {string} responseText - The AI-generated response
 * @returns {string} Response with disclaimer appended
 */
function appendDisclaimer(responseText) {
  return `${responseText}\n\n${AI_DISCLAIMER}`;
}

module.exports = { appendDisclaimer, AI_DISCLAIMER };
