/**
 * Integration Tests for API Endpoints
 */

const request = require('supertest');
const app = require('../src/app');

describe('API Endpoints', () => {
  describe('GET /health', () => {
    test('should return 200 OK', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
    });
  });

  describe('POST /extract', () => {
    test('should extract amounts from text input', async () => {
      const response = await request(app)
        .post('/extract')
        .send({ text: 'Total: INR 1200 | Paid: 1000 | Due: 200' })
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
      expect(response.body.currency).toBe('INR');
      expect(response.body.amounts).toBeInstanceOf(Array);
      expect(response.body.amounts.length).toBeGreaterThan(0);
    });

    test('should handle comma-separated numbers', async () => {
      const response = await request(app)
        .post('/extract')
        .send({ text: 'Total: Rs 1,200 | Paid: 1,000 | Due: 200' })
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
      
      // Check that amounts with commas were parsed correctly
      const values = response.body.amounts.map(a => a.value);
      expect(values).toContain(1200);
      expect(values).toContain(1000);
      expect(values).toContain(200);
    });

    test('should return no_amounts_found for text without numbers', async () => {
      const response = await request(app)
        .post('/extract')
        .send({ text: 'Some random text with no amounts' })
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('no_amounts_found');
    });

    test('should return 400 when no input provided', async () => {
      const response = await request(app)
        .post('/extract')
        .send({})
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(400);
    });

    test('should classify amounts correctly', async () => {
      const response = await request(app)
        .post('/extract')
        .send({ text: 'Grand Total: ₹1200 | Received Paid: ₹1000 | Balance Due: ₹200' })
        .set('Content-Type', 'application/json');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
      
      const amounts = response.body.amounts;
      const types = amounts.map(a => a.type);
      
      // Should have at least total and paid
      expect(types).toContain('total_bill');
      expect(types.length).toBe(3); // Should extract 3 amounts
    });
  });
});
