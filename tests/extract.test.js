/**
 * Tests for Extract Service
 */

const { extractTokens, hasAmounts } = require('../src/services/extract.service');

describe('Extract Service', () => {
  describe('extractTokens', () => {
    test('should extract tokens from well-formed text', () => {
      const text = 'Total: INR 1200 | Paid: 1000 | Due: 200';
      const result = extractTokens(text);

      expect(result.raw_tokens).toContain('1200');
      expect(result.raw_tokens).toContain('1000');
      expect(result.raw_tokens).toContain('200');
      expect(result.currency_hint).toBe('INR');
      expect(result.confidence).toBeGreaterThan(0);
    });

    test('should extract tokens with commas', () => {
      const text = 'Total: 1,200 | Paid: 1,000';
      const result = extractTokens(text);

      expect(result.raw_tokens).toContain('1,200');
      expect(result.raw_tokens).toContain('1,000');
    });

    test('should extract percent tokens', () => {
      const text = 'Discount: 10%';
      const result = extractTokens(text);

      expect(result.raw_tokens).toContain('10%');
    });

    test('should detect USD currency', () => {
      const text = 'Total: $100';
      const result = extractTokens(text);

      expect(result.currency_hint).toBe('USD');
    });

    test('should handle OCR errors in text', () => {
      const text = 'T0tal: Rs l200 | Pald: 1OOO';
      const result = extractTokens(text);

      expect(result.raw_tokens.length).toBeGreaterThan(0);
    });
  });

  describe('hasAmounts', () => {
    test('should return true when amounts found', () => {
      const result = { raw_tokens: ['1200', '1000'] };
      expect(hasAmounts(result)).toBe(true);
    });

    test('should return false when no amounts found', () => {
      const result = { raw_tokens: [] };
      expect(hasAmounts(result)).toBe(false);
    });
  });
});
