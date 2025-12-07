/**
 * Confidence scoring utilities
 */

/**
 * Calculate OCR confidence score
 * @param {string} text - Extracted text
 * @param {Array} tokens - Extracted tokens
 * @param {string|null} currency - Detected currency
 * @returns {number} Confidence score (0-1)
 */
function calculateOCRConfidence(text, tokens, currency) {
  let confidence = 0.4; // Base confidence

  // +0.15 if more than 2 numeric tokens found
  if (tokens.length > 2) {
    confidence += 0.15;
  }

  // +0.1 if currency hint present
  if (currency) {
    confidence += 0.1;
  }

  // -0.1 if >30% of tokens contain letters (OCR noise)
  const tokensWithLetters = tokens.filter(t => /[a-zA-Z]/.test(t.token)).length;
  if (tokens.length > 0 && tokensWithLetters / tokens.length > 0.3) {
    confidence -= 0.1;
  }

  // Clamp to [0.2, 0.95]
  return Math.max(0.2, Math.min(0.95, confidence));
}

/**
 * Calculate normalization confidence for a single token
 * @param {string} originalToken - Original token
 * @param {string} normalizedToken - Normalized token
 * @param {number} correctionsApplied - Number of corrections
 * @param {boolean} hasCurrencyInContext - Currency in context
 * @returns {number} Confidence score (0-1)
 */
function calculateNormalizationConfidence(
  originalToken,
  normalizedToken,
  correctionsApplied,
  hasCurrencyInContext
) {
  let confidence = 0.6; // Start

  // +0.2 if no corrections required
  if (correctionsApplied === 0) {
    confidence += 0.2;
  } else {
    // -0.15 per correction (cap min 0.2)
    confidence -= 0.15 * correctionsApplied;
  }

  // +0.1 if surrounding context contains currency
  if (hasCurrencyInContext) {
    confidence += 0.1;
  }

  return Math.max(0.2, Math.min(1.0, confidence));
}

/**
 * Calculate classification confidence for a token
 * @param {string} label - Assigned label
 * @param {string} context - Context window
 * @param {boolean} exactKeywordMatch - Exact keyword within 5 chars
 * @param {boolean} hasCurrency - Currency in context
 * @param {number} normalizationConfidence - Token normalization confidence
 * @returns {number} Confidence score (0-1)
 */
function calculateClassificationConfidence(
  label,
  context,
  exactKeywordMatch,
  hasCurrency,
  normalizationConfidence
) {
  let confidence = 0.5; // Start

  // +0.3 if exact label keyword appears within 5 characters before token
  if (exactKeywordMatch) {
    confidence += 0.3;
  }

  // +0.1 if currency present in same context
  if (hasCurrency) {
    confidence += 0.1;
  }

  // -0.2 if token normalization confidence < 0.4
  if (normalizationConfidence < 0.4) {
    confidence -= 0.2;
  }

  return Math.max(0.2, Math.min(1.0, confidence));
}

/**
 * Calculate average confidence from array of values
 * @param {Array<number>} confidences - Array of confidence scores
 * @returns {number} Average confidence
 */
function averageConfidence(confidences) {
  if (confidences.length === 0) return 0;
  const sum = confidences.reduce((acc, val) => acc + val, 0);
  return Math.round((sum / confidences.length) * 100) / 100;
}

module.exports = {
  calculateOCRConfidence,
  calculateNormalizationConfidence,
  calculateClassificationConfidence,
  averageConfidence,
};
