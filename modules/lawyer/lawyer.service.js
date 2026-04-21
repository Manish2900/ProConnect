/**
 * Lawyer verification service.
 */
const { mockVerify } = require('./lawyer.mock');

/**
 * Verify a lawyer's credentials via Bar Council.
 * @param {string} barId - Bar Council registration ID
 * @param {string} name - Lawyer's name
 */
async function verify(barId, name) {
  // In production: call actual Bar Council API with retry logic
  // For MVP: use mock
  const result = mockVerify(barId, name);
  return result;
}

module.exports = { verify };
