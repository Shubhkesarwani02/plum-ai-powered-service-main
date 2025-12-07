/**
 * Token Extraction Service
 */

const { extractNumericTokens, detectCurrency } = require('../utils/regex');
const { calculateOCRConfidence } = require('../utils/confidence');

/**
 * Extract raw tokens from text
 * @param {string} rawText - Input text (from OCR or direct input)
 * @returns {object} Token extraction results
 */
function extractTokens(rawText) {
  // Extract numeric tokens with provenance
  const tokens = extractNumericTokens(rawText);
  
  // Detect currency
  const currency = detectCurrency(rawText);
  
  // Calculate confidence
  const confidence = calculateOCRConfidence(rawText, tokens, currency);
  
  // Build raw tokens list
  const rawTokens = tokens.map(t => t.token);
  
  return {
    raw_tokens: rawTokens,
    currency_hint: currency,
    confidence: Math.round(confidence * 100) / 100,
    _internal: {
      tokensWithProvenance: tokens, // Keep for next stages
      rawText,
    },
  };
}

/**
 * Check if extraction found any amounts
 * @param {object} extractionResult - Result from extractTokens
 * @returns {boolean} True if amounts found
 */
function hasAmounts(extractionResult) {
  return extractionResult.raw_tokens.length > 0;
}

module.exports = {
  extractTokens,
  hasAmounts,
};
