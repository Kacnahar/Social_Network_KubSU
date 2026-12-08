// Лимиты частоты действий (core/limits.ts): сверх предела — 429 «Слишком часто, попробуйте позже»

import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createTestContext, type TestContext } from '../testing';
import { ACTION_LIMITS } from './limits';

describe('лимиты частоты действий', () => {
  let t: TestContext;
  let token: string;
  let postId: string;

  beforeAll(async () => {
    t = await createTestContext({ ACTION_LIMITS: 'true' });
    token = await t.registerAs('student', 'limits@example.com');
    await t.app.inject({ method: 'PUT', url: '/v1/profile', headers: t.authed(token), payload: { displayName: 'Лимит' } });
    postId = (await t.app.inject({ method: 'POST', url: '/v1/posts', headers: t.authed(token), payload: { text: 'пост' } })).json().postId;
  });
  afterAll(async () => {
    vi.useRealTimers();
    await t.close();
  });

  it('лайки: сверх предела — 429 с понятным текстом; через минуту снова можно', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    for (let i = 0; i < ACTION_LIMITS.like.max; i += 1) {
      const res = await t.app.inject({ method: i % 2 === 0 ? 'PUT' : 'DELETE', url: `/v1/posts/${postId}/like`, headers: t.authed(token) });
      expect(res.statusCode, res.body).toBe(200);
    }
    const blocked = await t.app.inject({ method: 'PUT', url: `/v1/posts/${postId}/like`, headers: t.authed(token) });
    expect(blocked.statusCode).toBe(429);
    expect(blocked.json().error).toMatchObject({ code: 'too_many_requests', key: 'common.tooOften', message: 'Слишком часто, попробуйте позже' });
    vi.setSystemTime(Date.now() + ACTION_LIMITS.like.windowMs + 1000);
    expect((await t.app.inject({ method: 'PUT', url: `/v1/posts/${postId}/like`, headers: t.authed(token) })).statusCode).toBe(200);
    vi.useRealTimers();
  });

  it('посты: сверх предела — 429', async () => {
    // Один пост уже создан в beforeAll
    for (let i = 1; i < ACTION_LIMITS.post.max; i += 1) {
      expect((await t.app.inject({ method: 'POST', url: '/v1/posts', headers: t.authed(token), payload: { text: `пост ${i}` } })).statusCode).toBe(200);
    }
    expect((await t.app.inject({ method: 'POST', url: '/v1/posts', headers: t.authed(token), payload: { text: 'лишний' } })).statusCode).toBe(429);
  });

  it('у каждого человека свой счёт', async () => {
    const other = await t.registerAs('student', 'limits-other@example.com');
    await t.app.inject({ method: 'PUT', url: '/v1/profile', headers: t.authed(other), payload: { displayName: 'Другой' } });
    expect((await t.app.inject({ method: 'POST', url: '/v1/posts', headers: t.authed(other), payload: { text: 'мой пост' } })).statusCode).toBe(200);
  });

  it('обращения в поддержку: не больше двух за 10 минут', async () => {
    for (let i = 0; i < ACTION_LIMITS.support.max; i += 1) {
      expect((await t.app.inject({ method: 'POST', url: '/v1/support', headers: t.authed(token), payload: { kind: 'support', subject: 'account', text: `вопрос ${i}` } })).statusCode).toBe(200);
    }
    expect((await t.app.inject({ method: 'POST', url: '/v1/support', headers: t.authed(token), payload: { kind: 'support', subject: 'account', text: 'ещё' } })).statusCode).toBe(429);
  });
});
