/**
 * Normalization Service - Fix OCR digit errors
 */

const { detectCurrency } = require('../utils/regex');
const { calculateNormalizationConfidence, averageConfidence } = require('../utils/confidence');

/**
 * Correct OCR digit errors
 * @param {string} tokenStr - Token string
 * @returns {object} Corrected token and corrections list
 */
function correctOCRDigits(tokenStr) {
  const corrections = [];
  let corrected = tokenStr;
  
  // Remove currency symbols first
  corrected = corrected.replace(/[₹$]/g, '').replace(/Rs\.?|INR|USD/gi, '').trim();
  
  // Check if it has a decimal point - preserve it
  const hasDecimal = corrected.includes('.');
  
  // Remove commas and spaces (thousand separators) but NOT decimal points
  corrected = corrected.replace(/,/g, '').replace(/\s+/g, '');
  
  // Letter fixes - track what we change
  
  // 'l' or 'I' between digits -> '1'
  if (/\d[lI]\d/.test(corrected)) {
    corrected = corrected.replace(/(?<=\d)[lI](?=\d)/g, '1');
    corrections.push('l/I->1');
  }
  
  // Leading 'l' before digit -> '1'
  if (/^[lI]\d/.test(corrected)) {
    corrected = corrected.replace(/^[lI]/i, '1');
    corrections.push('leading l->1');
  }
  
  // 'O' or 'o' -> '0' (but be careful not to replace if it's standalone)
  if (/[Oo]/.test(corrected)) {
    corrected = corrected.replace(/[Oo]/g, '0');
    corrections.push('O->0');
  }
  
  // 'S' that looks like '5' (heuristic: S at start with digit after or between digits)
  if (/^S\d/.test(corrected) || /\dS\d/.test(corrected)) {
    corrected = corrected.replace(/S/g, '5');
    corrections.push('S->5');
  }
  
  // 'Z' -> '2' (less common but happens)
  if (/^Z\d/.test(corrected) || /\dZ\d/.test(corrected)) {
    corrected = corrected.replace(/Z/g, '2');
    corrections.push('Z->2');
  }
  
  // 'B' -> '8' or '6' (context dependent - use 8 by default)
  if (/^B\d/.test(corrected) || /\dB\d/.test(corrected)) {
    corrected = corrected.replace(/B/g, '8');
    corrections.push('B->8');
  }
  
  return {
    corrected,
    corrections,
  };
}

/**
 * Normalize a single token
 * @param {object} tokenObj - Token object with token, context, etc.
 * @param {string} rawText - Original full text
 * @returns {object} Normalized token with value and confidence
 */
function normalizeToken(tokenObj, rawText) {
  const { token, context, hasPercent } = tokenObj;
  
  // Check if currency in context
  const hasCurrencyInContext = detectCurrency(context) !== null;
  
  // Handle percentage tokens separately
  if (hasPercent) {
    const numPart = token.replace('%', '');
    const { corrected, corrections } = correctOCRDigits(numPart);
    
    // Validate it's a number
    if (!/^\d+(\.\d+)?$/.test(corrected)) {
      return {
        original: token,
        normalized: null,
        isPercent: true,
        confidence: 0,
        corrections,
      };
    }
    
    const confidence = calculateNormalizationConfidence(
      token,
      corrected,
      corrections.length,
      hasCurrencyInContext
    );
    
    return {
      original: token,
      normalized: parseFloat(corrected),
      isPercent: true,
      confidence: Math.round(confidence * 100) / 100,
      corrections,
    };
  }
  
  // Normal numeric token
  const { corrected, corrections } = correctOCRDigits(token);
  
  // Validate result is numeric
  if (!/^\d+(\.\d+)?$/.test(corrected)) {
    return {
      original: token,
      normalized: null,
      isPercent: false,
      confidence: 0,
      corrections,
    };
  }
  
  const confidence = calculateNormalizationConfidence(
    token,
    corrected,
    corrections.length,
    hasCurrencyInContext
  );
  
  return {
    original: token,
    normalized: parseFloat(corrected),
    isPercent: false,
    confidence: Math.round(confidence * 100) / 100,
    corrections,
  };
}

/**
 * Normalize all tokens
 * @param {object} extractionResult - Result from extract service
 * @returns {object} Normalization results
 */
function normalizeTokens(extractionResult) {
  const { _internal } = extractionResult;
  const { tokensWithProvenance, rawText } = _internal;
  
  const normalized = tokensWithProvenance.map(t => {
    const result = normalizeToken(t, rawText);
    return {
      ...result,
      context: t.context,
      index: t.index,
    };
  });
  
  // Filter out null normalizations and percentages for the amounts list
  const validAmounts = normalized.filter(n => n.normalized !== null && !n.isPercent);
  
  // Calculate overall normalization confidence
  const confidences = normalized
    .filter(n => n.normalized !== null)
    .map(n => n.confidence);
  
  const normalizationConfidence = averageConfidence(confidences);
  
  return {
    normalized_amounts: validAmounts.map(n => n.normalized),
    normalization_confidence: normalizationConfidence,
    _internal: {
      normalizedTokens: normalized, // Keep for classification
      rawText,
    },
  };
}

module.exports = {
  correctOCRDigits,
  normalizeToken,
  normalizeTokens,
};
