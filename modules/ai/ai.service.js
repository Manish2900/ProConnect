/**
 * AI Consultation service.
 * For MVP: Returns mock legal guidance responses based on context.
 * In production: Would call an LLM API (OpenAI, etc.)
 */
const db = require('../../config/database');
const { appendDisclaimer } = require('./ai.disclaimer');
const { simplifyResponse } = require('./ai.simplifier');

// Mock AI responses based on category keywords
const MOCK_RESPONSES = {
  property: `Based on the information provided, here is general guidance for your property matter:

1. Document everything: Keep all rental agreements, payment receipts, and communication records.
2. Notice requirements: Under the Transfer of Property Act, 1882, tenants must receive proper notice before eviction proceedings.
3. Legal recourse: You may approach the Rent Controller or Civil Court depending on your jurisdiction.
4. Timeline: Property disputes in India typically take 6-18 months through the court system, though mediation can be faster.
5. Consider mediation: Many property disputes can be resolved through the Lok Adalat system at minimal cost.

Prima facie, you appear to have grounds for further action. It is advisable to maintain status quo while pursuing legal remedies.`,

  family: `Here is general guidance for your family law matter:

1. Under the Hindu Marriage Act, 1955, or the Special Marriage Act, 1954, various reliefs are available.
2. Maintenance rights: Under Section 125 CrPC, you may claim maintenance from your spouse.
3. Custody matters: Courts prioritize the welfare and best interest of the child above all else.
4. Domestic violence: The Protection of Women from Domestic Violence Act, 2005 provides immediate relief.
5. Mediation is strongly encouraged in family disputes before approaching the court.

Bona fide efforts at reconciliation should be documented for the court record.`,

  employment: `Here is general guidance for your employment matter:

1. The Industrial Disputes Act, 1947 protects against wrongful termination for workmen.
2. Under the Payment of Wages Act, 1936, wages must be paid within 7-10 days of the wage period.
3. Sexual harassment complaints should be filed with the Internal Complaints Committee under the POSH Act, 2013.
4. Notice period and severance: Check your employment contract and applicable shops and establishments act.
5. Labour courts have jurisdiction over employment disputes involving workmen.

De facto, employment disputes often resolve faster through conciliation than litigation.`,

  crime: `Here is general guidance for your criminal matter:

1. FIR filing: Under Section 154 CrPC, police are obligated to register an FIR for cognizable offences.
2. If police refuse to file FIR: Approach the Superintendent of Police or file a complaint before the Magistrate under Section 156(3).
3. Bail: For bailable offences, bail is a right. For non-bailable offences, it is at the court's discretion.
4. Anticipatory bail: Under Section 438 CrPC, you may apply for anticipatory bail if you apprehend arrest.
5. Legal aid: Under Section 304 CrPC, you have the right to free legal services if you cannot afford a lawyer.

Ex parte orders may be obtained in urgent situations.`,

  consumer: `Here is general guidance for your consumer complaint:

1. The Consumer Protection Act, 2019 allows complaints for deficiency in service or defective goods.
2. Filing: District Commission (claims up to ₹1 crore), State Commission (₹1-10 crore), National Commission (above ₹10 crore).
3. E-filing: Complaints can now be filed online at edaakhil.nic.in.
4. Time limit: File within 2 years from the date of cause of action.
5. Relief available: Refund, replacement, compensation for mental agony, and litigation costs.

Caveat emptor applies, but the Act provides strong consumer protections.`,

  other: `Here is general guidance for your legal query:

1. RTI applications: File under the Right to Information Act, 2005 with ₹10 fee to the designated Public Information Officer.
2. Cyber crime: Report at cybercrime.gov.in or the nearest cyber crime cell.
3. Civil suits: File in the appropriate civil court based on jurisdiction and pecuniary limits.
4. Legal aid: Free legal aid is available under the Legal Services Authorities Act, 1987.
5. Alternative dispute resolution: Consider mediation or arbitration for faster resolution.

It is recommended to consult a qualified advocate for case-specific advice.`,
};

/**
 * Generate an AI consultation response.
 * @param {string} userId
 * @param {string} prompt - User's question
 * @param {string|null} caseId - Optional case ID for context
 * @param {boolean} simpleMode - Whether to apply text simplification
 */
async function consult(userId, prompt, caseId, simpleMode) {
  // Determine category context
  let categorySlug = 'other';

  if (caseId) {
    const caseResult = await db.query(
      `SELECT cat.slug FROM cases c
       JOIN categories cat ON cat.id = c.category_id
       WHERE c.id = $1`,
      [caseId]
    );
    if (caseResult.rows.length > 0) {
      categorySlug = caseResult.rows[0].slug;
    }
  } else {
    // Try to detect category from prompt keywords
    const promptLower = prompt.toLowerCase();
    if (/tenant|rent|property|landlord|evict/i.test(promptLower)) categorySlug = 'property';
    else if (/divorce|custody|marriage|maintenance|domestic/i.test(promptLower)) categorySlug = 'family';
    else if (/salary|termination|employer|workplace|harassment/i.test(promptLower)) categorySlug = 'employment';
    else if (/fir|arrest|bail|police|crime/i.test(promptLower)) categorySlug = 'crime';
    else if (/refund|product|consumer|defect|complaint/i.test(promptLower)) categorySlug = 'consumer';
  }

  // Get mock response for this category
  let responseText = MOCK_RESPONSES[categorySlug] || MOCK_RESPONSES.other;

  // Append the disclaimer (soft-redirect, NOT hard block)
  responseText = appendDisclaimer(responseText);

  // Apply simple mode if requested
  let tooltips = [];
  if (simpleMode) {
    const simplified = simplifyResponse(responseText);
    responseText = simplified.simplifiedText;
    tooltips = simplified.tooltips;
  }

  // Save the consultation to DB
  try {
    await db.query(
      `INSERT INTO ai_consultations (user_id, case_id, prompt, response, simple_mode)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, caseId || null, prompt, responseText, simpleMode]
    );
  } catch (err) {
    console.error('Failed to save AI consultation:', err.message);
    // Non-fatal — still return the response
  }

  return {
    response: responseText,
    categoryDetected: categorySlug,
    simpleMode,
    ...(simpleMode && { tooltips }),
  };
}

module.exports = { consult };
