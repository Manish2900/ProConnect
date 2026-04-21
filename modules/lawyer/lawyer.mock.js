/**
 * Mock Bar Council API response generator.
 * In production: This would call the actual Bar Council of India verification API.
 *
 * For MVP: Returns deterministic mock responses based on the bar_id format.
 * - bar_id starting with "BCI" → valid lawyer
 * - bar_id starting with "EXP" → expired certificate
 * - bar_id starting with "DIS" → has disciplinary actions
 * - anything else → invalid
 */

/**
 * Mock verification against Bar Council.
 * @param {string} barId
 * @param {string} name
 * @returns {object} Mock Bar Council response
 */
function mockVerify(barId, name) {
  const prefix = barId.substring(0, 3).toUpperCase();

  switch (prefix) {
    case 'BCI':
      return {
        valid: true,
        lawyerName: name,
        barId,
        stateBarCouncil: 'Bar Council of Maharashtra & Goa',
        enrollmentDate: '2015-06-15',
        certificateCurrent: true,
        disciplinaryActions: [],
        practiceAreas: ['Civil', 'Criminal', 'Property'],
        verifiedAt: new Date().toISOString(),
      };

    case 'EXP':
      return {
        valid: true,
        lawyerName: name,
        barId,
        stateBarCouncil: 'Bar Council of Delhi',
        enrollmentDate: '2010-03-20',
        certificateCurrent: false,
        disciplinaryActions: [],
        practiceAreas: ['Family', 'Civil'],
        verifiedAt: new Date().toISOString(),
        warning: 'Certificate has expired. Renewal pending.',
      };

    case 'DIS':
      return {
        valid: true,
        lawyerName: name,
        barId,
        stateBarCouncil: 'Bar Council of Uttar Pradesh',
        enrollmentDate: '2008-11-10',
        certificateCurrent: true,
        disciplinaryActions: [
          {
            date: '2022-09-14',
            type: 'Warning',
            description: 'Professional misconduct — failure to appear in court',
            status: 'Resolved',
          },
        ],
        practiceAreas: ['Criminal'],
        verifiedAt: new Date().toISOString(),
      };

    default:
      return {
        valid: false,
        lawyerName: null,
        barId,
        stateBarCouncil: null,
        enrollmentDate: null,
        certificateCurrent: false,
        disciplinaryActions: [],
        practiceAreas: [],
        verifiedAt: new Date().toISOString(),
        error: 'Bar ID not found in the registry. Please verify the ID and try again.',
      };
  }
}

module.exports = { mockVerify };
