/**
 * Classification Service - Rule-based amount type classification
 */

const { detectCurrency } = require('../utils/regex');
const { calculateClassificationConfidence, averageConfidence } = require('../utils/confidence');
const { buildSourceString } = require('../utils/provenance');

// Label keywords with priority order
const LABEL_KEYWORDS = {
  total_bill: ['grand total', 'total bill', 'invoice total', 'net amount', 'bill amount', 'total'],
  paid: ['paid', 'received', 'amount paid', 'advance', 'payment'],
  due: ['balance due', 'due', 'balance', 'pending', 'outstanding'],
  discount: ['discount', 'disc', 'off', 'offer'],
  tax: ['gst', 'tax', 'vat', 'cgst', 'sgst', 'igst'],
  subtotal: ['subtotal', 'sub total', 'sub-total'],
};

// Priority order for classification (higher priority wins)
const LABEL_PRIORITY = ['total_bill', 'paid', 'due', 'discount', 'tax', 'subtotal'];

/**
 * Find best matching label for a token based on context
 * @param {string} context - Context window around token
 * @param {number} tokenIndex - Position of token in original text
 * @returns {object} Label and metadata
 */
function classifyByContext(context, tokenIndex) {
  const lowerContext = context.toLowerCase();
  
  // Track matches for each label type
  const matches = {};
  
  for (const [label, keywords] of Object.entries(LABEL_KEYWORDS)) {
    for (const keyword of keywords) {
      const keywordIndex = lowerContext.indexOf(keyword);
      if (keywordIndex !== -1) {
        // Check if keyword is close to the token (within context window)
        const distance = Math.abs(keywordIndex - 30); // 30 is approximate center of context
        
        if (!matches[label] || distance < matches[label].distance) {
          matches[label] = {
            keyword,
            distance,
            exact: distance < 5, // Within 5 chars = exact match
          };
        }
      }
    }
  }
  
  // If no matches, return unknown
  if (Object.keys(matches).length === 0) {
    return {
      label: 'unknown',
      exactMatch: false,
      keyword: null,
    };
  }
  
  // Select label by priority
  for (const label of LABEL_PRIORITY) {
    if (matches[label]) {
      return {
        label,
        exactMatch: matches[label].exact,
        keyword: matches[label].keyword,
      };
    }
  }
  
  // Fallback to first match
  const firstLabel = Object.keys(matches)[0];
  return {
    label: firstLabel,
    exactMatch: matches[firstLabel].exact,
    keyword: matches[firstLabel].keyword,
  };
}

/**
 * Classify all normalized tokens
 * @param {object} normalizationResult - Result from normalize service
 * @param {string} currencyHint - Currency hint from extraction
 * @returns {object} Classification results
 */
function classifyAmounts(normalizationResult, currencyHint) {
  const { _internal } = normalizationResult;
  const { normalizedTokens, rawText } = _internal;
  
  // Filter out null and percentage tokens for monetary amounts
  const monetaryTokens = normalizedTokens.filter(
    t => t.normalized !== null && !t.isPercent
  );
  
  if (monetaryTokens.length === 0) {
    return {
      amounts: [],
      confidence: 0,
      currency: currencyHint,
    };
  }
  
  // Classify each token
  const classified = monetaryTokens.map(token => {
    const { label, exactMatch, keyword } = classifyByContext(
      token.context,
      token.index
    );
    
    const hasCurrency = detectCurrency(token.context) !== null;
    
    const confidence = calculateClassificationConfidence(
      label,
      token.context,
      exactMatch,
      hasCurrency,
      token.confidence
    );
    
    return {
      type: label,
      value: token.normalized,
      source: buildSourceString(token.context),
      confidence: Math.round(confidence * 100) / 100,
      _keyword: keyword, // Internal for debugging
    };
  });
  
  // Handle inference for unknown amounts
  const inferredClassified = inferUnknownAmounts(classified, rawText);
  
  // Calculate overall confidence
  const confidences = inferredClassified.map(c => c.confidence);
  const overallConfidence = averageConfidence(confidences);
  
  return {
    amounts: inferredClassified.map(c => ({
      type: c.type,
      value: c.value,
      source: c.source,
    })),
    confidence: overallConfidence,
    currency: currencyHint,
  };
}

/**
 * Attempt to infer labels for unknown amounts
 * @param {Array} classified - Classified amounts
 * @param {string} rawText - Full text
 * @returns {Array} Updated classifications
 */
function inferUnknownAmounts(classified, rawText) {
  const unknownIndices = classified
    .map((c, i) => (c.type === 'unknown' ? i : -1))
    .filter(i => i !== -1);
  
  if (unknownIndices.length === 0) {
    return classified;
  }
  
  // Simple inference: if only one high-value unknown and text contains "total"
  if (
    unknownIndices.length === 1 &&
    classified.length === 1 &&
    /total/i.test(rawText)
  ) {
    const idx = unknownIndices[0];
    if (classified[idx].confidence >= 0.6) {
      classified[idx].type = 'total_bill';
      // Keep confidence as-is since this is inference
    }
  }
  
  return classified;
}

module.exports = {
  classifyAmounts,
  classifyByContext,
};
