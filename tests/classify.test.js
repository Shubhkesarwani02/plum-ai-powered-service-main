/**
 * Tests for Classify Service
 */

const { classifyByContext } = require('../src/services/classify.service');

describe('Classify Service', () => {
  describe('classifyByContext', () => {
    test('should classify as total_bill', () => {
      const context = 'Total: INR 1200 Grand Total';
      const result = classifyByContext(context, 15);

      expect(result.label).toBe('total_bill');
      expect(result.keyword).toBeTruthy();
    });

    test('should classify as paid', () => {
      const context = 'Amount Paid: 1000 Received';
      const result = classifyByContext(context, 15);

      expect(result.label).toBe('paid');
    });

    test('should classify as due', () => {
      const context = 'Balance Due: 200 Pending';
      const result = classifyByContext(context, 15);

      expect(result.label).toBe('due');
    });

    test('should classify as discount', () => {
      const context = 'Discount: 10% off';
      const result = classifyByContext(context, 15);

      expect(result.label).toBe('discount');
    });

    test('should classify as tax', () => {
      const context = 'GST Tax: 180';
      const result = classifyByContext(context, 15);

      expect(result.label).toBe('tax');
    });

    test('should return unknown for unclear context', () => {
      const context = 'Some random text 1200';
      const result = classifyByContext(context, 15);

      expect(result.label).toBe('unknown');
    });

    test('should prioritize total_bill over other labels', () => {
      const context = 'Total Amount Due: 1200';
      const result = classifyByContext(context, 15);

      // Should prefer total_bill due to priority
      expect(result.label).toBe('total_bill');
    });
  });
});
