/**
 * OCR Service - Tesseract integration
 */

const tesseract = require('node-tesseract-ocr');
const config = require('../config/tesseract.config');

/**
 * Extract text from image using Tesseract OCR
 * @param {string} imagePath - Path to image file
 * @returns {Promise<{text: string, confidence: number}>} Extracted text and confidence
 */
async function extractText(imagePath) {
  try {
    const text = await tesseract.recognize(imagePath, config);
    
    // Clean up text - replace newlines with spaces, collapse multiple spaces
    const cleaned = text.replace(/\s+/g, ' ').trim();
    
    // Heuristic confidence based on text quality
    // Tesseract node wrapper doesn't provide per-call confidence
    const confidence = estimateOCRQuality(cleaned);
    
    return {
      text: cleaned,
      confidence,
    };
  } catch (error) {
    throw new Error(`OCR extraction failed: ${error.message}`);
  }
}

/**
 * Estimate OCR quality based on text characteristics
 * @param {string} text - Extracted text
 * @returns {number} Estimated confidence (0-1)
 */
function estimateOCRQuality(text) {
  let confidence = 0.5;
  
  // Check text length
  if (text.length > 50) {
    confidence += 0.1;
  }
  
  // Check for reasonable ratio of alphanumeric to total characters
  const alphanumeric = text.replace(/[^a-zA-Z0-9]/g, '').length;
  const ratio = alphanumeric / text.length;
  
  if (ratio > 0.5) {
    confidence += 0.15;
  } else if (ratio < 0.3) {
    confidence -= 0.1;
  }
  
  // Check for presence of digits (expected in bills)
  if (/\d/.test(text)) {
    confidence += 0.1;
  }
  
  return Math.max(0.2, Math.min(0.95, confidence));
}

module.exports = {
  extractText,
};
