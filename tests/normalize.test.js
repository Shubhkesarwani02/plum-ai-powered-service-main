/**
 * Tests for Normalize Service
 */

const { correctOCRDigits, normalizeToken } = require('../src/services/normalize.service');

describe('Normalize Service', () => {
  describe('correctOCRDigits', () => {
    test('should correct l to 1', () => {
      const result = correctOCRDigits('l200');
      expect(result.corrected).toBe('1200');
      expect(result.corrections).toContain('leading l->1');
    });

    test('should correct O to 0', () => {
      const result = correctOCRDigits('1OOO');
      expect(result.corrected).toBe('1000');
      expect(result.corrections).toContain('O->0');
    });

    test('should correct multiple errors', () => {
      const result = correctOCRDigits('l2OO');
      expect(result.corrected).toBe('1200');
    });

    test('should remove commas', () => {
      const result = correctOCRDigits('1,200');
      expect(result.corrected).toBe('1200');
    });

    test('should handle decimal numbers', () => {
      const result = correctOCRDigits('1200.50');
      expect(result.corrected).toBe('1200.50');
    });

    test('should correct S to 5', () => {
      const result = correctOCRDigits('S00');
      expect(result.corrected).toBe('500');
    });

    test('should correct Z to 2', () => {
      const result = correctOCRDigits('Z50');
      expect(result.corrected).toBe('250');
    });

    test('should correct B to 8', () => {
      const result = correctOCRDigits('B00');
      expect(result.corrected).toBe('800');
    });
  });

  describe('normalizeToken', () => {
    test('should normalize valid token', () => {
      const tokenObj = {
        token: '1200',
        context: 'Total: INR 1200',
        hasPercent: false,
      };
      const result = normalizeToken(tokenObj, 'Total: INR 1200');

      expect(result.normalized).toBe(1200);
      expect(result.confidence).toBeGreaterThan(0);
    });

    test('should normalize percent token', () => {
      const tokenObj = {
        token: '10%',
        context: 'Discount: 10%',
        hasPercent: true,
      };
      const result = normalizeToken(tokenObj, 'Discount: 10%');

      expect(result.normalized).toBe(10);
      expect(result.isPercent).toBe(true);
    });

    test('should handle OCR errors', () => {
      const tokenObj = {
        token: 'l200',
        context: 'Total: Rs l200',
        hasPercent: false,
      };
      const result = normalizeToken(tokenObj, 'Total: Rs l200');

      expect(result.normalized).toBe(1200);
      expect(result.corrections.length).toBeGreaterThan(0);
    });
  });
});
