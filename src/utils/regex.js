/**
 * Regex patterns for numeric token extraction
 */

// Numeric tokens with improved pattern to avoid splitting numbers
// Matches: currency symbols (optional) + whitespace (optional) + number + percent (optional)
const NUM_REGEX = /(₹|Rs\.?|INR|USD|\$)?\s*(\d{1,3}(?:[,\s]\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)(%?)/gi;

// Percent pattern like "10%"
const PERCENT_REGEX = /([0-9]+(?:\.[0-9]+)?)\s*%/g;

// Currency detection patterns
const CURRENCY_PATTERNS = {
  INR: /(?:₹|Rs\.?|INR)/gi,
  USD: /(?:\$|USD)/gi,
};

/**
 * Extract all numeric tokens from text with their positions
 * @param {string} text - Input text
 * @returns {Array} Array of token objects with position and context
 */
function extractNumericTokens(text) {
  const tokens = [];
  let match;

  // Reset regex index
  NUM_REGEX.lastIndex = 0;

  while ((match = NUM_REGEX.exec(text)) !== null) {
    const fullMatch = match[0];
    const currency = match[1] || '';
    const value = match[2];
    const percentSign = match[3] || '';
    const index = match.index;

    // Skip if value is empty or invalid
    if (!value || value.trim() === '') {
      continue;
    }

    // Extract context window (30 chars before and after)
    const contextStart = Math.max(0, index - 30);
    const contextEnd = Math.min(text.length, index + fullMatch.length + 30);
    const context = text.slice(contextStart, contextEnd).trim();

    tokens.push({
      token: value + percentSign,
      rawMatch: fullMatch,
      index,
      context,
      hasPercent: percentSign === '%',
    });
  }

  return tokens;
}

/**
 * Detect currency hint from text
 * @param {string} text - Input text
 * @returns {string|null} Currency code or null
 */
function detectCurrency(text) {
  const currencyCounts = {};

  for (const [currency, pattern] of Object.entries(CURRENCY_PATTERNS)) {
    const matches = text.match(pattern);
    if (matches) {
      currencyCounts[currency] = matches.length;
    }
  }

  // Return most frequent currency
  if (Object.keys(currencyCounts).length === 0) {
    return null;
  }

  return Object.keys(currencyCounts).reduce((a, b) =>
    currencyCounts[a] > currencyCounts[b] ? a : b
  );
}

module.exports = {
  NUM_REGEX,
  PERCENT_REGEX,
  CURRENCY_PATTERNS,
  extractNumericTokens,
  detectCurrency,
};
