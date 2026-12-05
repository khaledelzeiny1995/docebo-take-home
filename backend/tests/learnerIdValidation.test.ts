import request from 'supertest';
import { createApp } from '../src/app';

describe('GET /api/learners/:learnerId/progress — learner ID validation', () => {
  const app = createApp();

  it.each(['0', '-1', '1.5', '0x1', '1e2'])(
    'returns 400 for non-canonical learner id %s',
    async (learnerId) => {
      const res = await request(app).get(`/api/learners/${learnerId}/progress`);
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/invalid learner id/i);
    },
  );
});
