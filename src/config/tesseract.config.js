/**
 * Tesseract OCR Configuration
 * 
 * PSM (Page Segmentation Mode):
 * - 3: Fully automatic page segmentation (default)
 * - 6: Assume a single uniform block of text
 * - 11: Sparse text. Find as much text as possible in no particular order
 * 
 * OEM (OCR Engine Mode):
 * - 1: Neural nets LSTM engine only
 * - 3: Default, based on what is available
 */

module.exports = {
  lang: 'eng',
  oem: 1, // LSTM engine
  psm: 6, // Single uniform block of text - good for receipts/bills
};
