// packages/test-utils/src/suites/health.ts
import { describe, it, expect } from 'vitest';
import request from 'supertest';

export function healthSuite(app) {
  describe('health', () => {
    it('returns 200', async () => {
      const res = await request(app).get('/api/health').expect(200);
      expect(res.body.status).toBe('ok');
    });

    it('returns JSON', async () => {
      await request(app)
        .get('/api/health')
        .expect('Content-Type', /json/);
    });
  });
}