/**
 * Provenance utilities - track source of extracted information
 */

/**
 * Build provenance source string
 * @param {string} context - Context snippet
 * @returns {string} Formatted source string
 */
function buildSourceString(context) {
  // Clean up context - remove excessive whitespace
  const cleaned = context.replace(/\s+/g, ' ').trim();
  
  // Limit to reasonable length
  const maxLength = 50;
  const truncated = cleaned.length > maxLength 
    ? cleaned.substring(0, maxLength) + '...' 
    : cleaned;
  
  return `text: '${truncated}'`;
}

/**
 * Extract context window around a position
 * @param {string} text - Full text
 * @param {number} index - Position index
 * @param {number} tokenLength - Length of token
 * @param {number} windowSize - Window size (default 30)
 * @returns {string} Context window
 */
function extractContextWindow(text, index, tokenLength, windowSize = 30) {
  const start = Math.max(0, index - windowSize);
  const end = Math.min(text.length, index + tokenLength + windowSize);
  return text.slice(start, end).trim();
}

module.exports = {
  buildSourceString,
  extractContextWindow,
};
