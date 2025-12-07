/**
 * Extract Controller
 */

const fs = require('fs').promises;
const path = require('path');
const { extractText } = require('../services/ocr.service');
const { extractTokens, hasAmounts } = require('../services/extract.service');
const { normalizeTokens } = require('../services/normalize.service');
const { classifyAmounts } = require('../services/classify.service');

/**
 * Main extraction endpoint handler
 */
async function extractFromRequest(req, res) {
  let uploadedFilePath = null;

  try {
    let rawText = null;

    // Check if text input provided
    if (req.body && req.body.text) {
      rawText = req.body.text;
    }
    // Check if file uploaded
    else if (req.file) {
      uploadedFilePath = req.file.path;
      
      // Perform OCR
      const ocrResult = await extractText(uploadedFilePath);
      rawText = ocrResult.text;

      console.log(`OCR extracted text (confidence: ${ocrResult.confidence}):`, rawText.substring(0, 100));
    } else {
      return res.status(400).json({
        status: 'error',
        message: 'Either "text" field or "file" upload is required',
      });
    }

    // Step 1: Extract tokens
    const extractionResult = extractTokens(rawText);
    console.log('Step 1 - Token Extraction:', {
      raw_tokens: extractionResult.raw_tokens,
      currency_hint: extractionResult.currency_hint,
      confidence: extractionResult.confidence,
    });

    // Guardrail: Check if any amounts found
    if (!hasAmounts(extractionResult)) {
      return res.json({
        status: 'no_amounts_found',
        reason: 'document too noisy',
      });
    }

    // Step 2: Normalize tokens
    const normalizationResult = normalizeTokens(extractionResult);
    console.log('Step 2 - Normalization:', {
      normalized_amounts: normalizationResult.normalized_amounts,
      normalization_confidence: normalizationResult.normalization_confidence,
    });

    // Guardrail: Check if any valid normalized amounts
    if (normalizationResult.normalized_amounts.length === 0) {
      return res.json({
        status: 'no_amounts_found',
        reason: 'could not normalize any amounts',
      });
    }

    // Step 3: Classify amounts
    const classificationResult = classifyAmounts(
      normalizationResult,
      extractionResult.currency_hint
    );
    console.log('Step 3 - Classification:', {
      amounts_count: classificationResult.amounts.length,
      confidence: classificationResult.confidence,
    });

    // Step 4: Build final output
    const finalOutput = {
      currency: classificationResult.currency || null,
      amounts: classificationResult.amounts,
      status: 'ok',
    };

    // Clean up uploaded file
    if (uploadedFilePath) {
      await fs.unlink(uploadedFilePath).catch(err => 
        console.error('Failed to delete uploaded file:', err)
      );
    }

    res.json(finalOutput);

  } catch (error) {
    console.error('Extraction error:', error);

    // Clean up uploaded file on error
    if (uploadedFilePath) {
      await fs.unlink(uploadedFilePath).catch(err => 
        console.error('Failed to delete uploaded file:', err)
      );
    }

    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
}

module.exports = {
  extractFromRequest,
};
