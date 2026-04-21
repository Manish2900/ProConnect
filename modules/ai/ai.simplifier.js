/**
 * AI text simplifier — "Simple Mode" processor.
 * When X-Simple-Mode: true header is sent:
 * 1. Replace Latin legal terms with plain English + bracket explanations
 * 2. Split sentences to max 12 words
 * 3. Mark words > 8 letters with tooltip metadata
 */

// Common Latin legal terms → plain English with original in brackets
const LATIN_REPLACEMENTS = {
  'prima facie': 'at first glance [prima facie: based on first impression]',
  'habeas corpus': 'produce the person [habeas corpus: right to appear before a judge]',
  'suo motu': 'on its own [suo motu: action taken by court without request]',
  'ad hoc': 'for this purpose [ad hoc: made for a specific situation]',
  'bona fide': 'in good faith [bona fide: genuine and sincere]',
  'de facto': 'in practice [de facto: exists in reality]',
  'de jure': 'by law [de jure: according to the law]',
  'ex parte': 'one-sided hearing [ex parte: hearing with only one party present]',
  'inter alia': 'among other things [inter alia: including but not limited to]',
  'ipso facto': 'by that very fact [ipso facto: as a direct result]',
  'locus standi': 'right to be heard [locus standi: legal standing to bring a case]',
  'mala fide': 'in bad faith [mala fide: with dishonest intent]',
  'mutatis mutandis': 'with needed changes [mutatis mutandis: adjusting for differences]',
  'obiter dictum': 'a side remark [obiter dictum: opinion not binding as law]',
  'res judicata': 'already decided [res judicata: matter already judged by court]',
  'status quo': 'current state [status quo: the existing situation]',
  'ultra vires': 'beyond authority [ultra vires: acting outside legal power]',
  'sub judice': 'under consideration [sub judice: case still being heard in court]',
  'caveat emptor': 'buyer beware [caveat emptor: buyer is responsible for checking quality]',
  'amicus curiae': 'friend of the court [amicus curiae: adviser to the court]',
};

/**
 * Replace Latin terms with plain English equivalents.
 */
function replaceLatinTerms(text) {
  let result = text;
  for (const [latin, replacement] of Object.entries(LATIN_REPLACEMENTS)) {
    const regex = new RegExp(latin, 'gi');
    result = result.replace(regex, replacement);
  }
  return result;
}

/**
 * Split long sentences into shorter ones (max 12 words per sentence).
 * Tries to split at natural clause boundaries (commas, semicolons, conjunctions).
 */
function simplifySentences(text) {
  // Split into sentences first
  const sentences = text.split(/(?<=[.!?])\s+/);
  const simplified = [];

  for (const sentence of sentences) {
    const words = sentence.split(/\s+/);

    if (words.length <= 12) {
      simplified.push(sentence);
      continue;
    }

    // Try to split at natural boundaries
    const clauseSplitters = /,\s*|\s+and\s+|\s+but\s+|\s+or\s+|\s+which\s+|\s+that\s+|\s+where\s+|;\s*/gi;
    const clauses = sentence.split(clauseSplitters).filter((c) => c.trim().length > 0);

    if (clauses.length > 1) {
      // Each clause becomes its own sentence
      for (const clause of clauses) {
        const trimmed = clause.trim();
        if (trimmed.length > 0) {
          // Capitalize first letter and add period if missing
          const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
          const ended = /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
          simplified.push(ended);
        }
      }
    } else {
      // Force-split at 12 words
      for (let i = 0; i < words.length; i += 12) {
        const chunk = words.slice(i, i + 12).join(' ');
        const ended = /[.!?]$/.test(chunk) ? chunk : `${chunk}.`;
        simplified.push(ended);
      }
    }
  }

  return simplified.join(' ');
}

/**
 * Find words > 8 letters and return tooltip metadata.
 * @param {string} text
 * @returns {{ text: string, tooltips: Array<{word: string, index: number}> }}
 */
function extractTooltipWords(text) {
  const words = text.match(/\b[a-zA-Z]+\b/g) || [];
  const tooltips = [];
  const seen = new Set();

  for (const word of words) {
    if (word.length > 8 && !seen.has(word.toLowerCase())) {
      seen.add(word.toLowerCase());
      tooltips.push({
        word,
        length: word.length,
      });
    }
  }

  return tooltips;
}

/**
 * Full simplification pipeline.
 * @param {string} text - Original AI response text
 * @returns {{ simplifiedText: string, tooltips: Array }}
 */
function simplifyResponse(text) {
  // Step 1: Replace Latin terms
  let processed = replaceLatinTerms(text);

  // Step 2: Simplify sentence length
  processed = simplifySentences(processed);

  // Step 3: Extract tooltip words
  const tooltips = extractTooltipWords(processed);

  return {
    simplifiedText: processed,
    tooltips,
  };
}

module.exports = { simplifyResponse, replaceLatinTerms, simplifySentences, extractTooltipWords };
