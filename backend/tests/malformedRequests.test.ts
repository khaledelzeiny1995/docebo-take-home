import request from 'supertest';
import { createApp } from '../src/app';

describe('malformed requests', () => {
  const app = createApp();

  it('returns 400 for a URL with broken percent-encoding', async () => {
    const res = await request(app).get('/api/learners/%E0/progress');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Malformed request' });
  });

  it('returns 400 for an invalid JSON body', async () => {
    const res = await request(app)
      .post('/api/learners/1/progress')
      .set('Content-Type', 'application/json')
      .send('{bad json');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Malformed request' });
  });
});
