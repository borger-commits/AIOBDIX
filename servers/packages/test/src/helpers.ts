import request from 'supertest';
import type { Express } from 'express';

// Build an authenticated agent for protected routes
export async function loginAs(app: Express, email: string) {
  const agent = request.agent(app);
  const res = await agent
    .post('/api/auth/login')
    .send({ email, password: 'password123' })
    .expect(200);
  return { agent, token: res.body.token };
}

// Shorthand for JSON requests
export function api(app: Express) {
  return request(app).set('Accept', 'application/json');
}

// Seed data factory
export function makeUser(overrides = {}) {
  return {
    email: `user${Date.now()}@test.com`,
    password: 'password123',
    name: 'Test User',
    ...overrides,
  };
}