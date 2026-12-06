import { forumThreadSchema, forumTopicSchema, likesPageSchema, type Role } from '@app/shared';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { commentLikes, forumMessageLikes, forumMessages, forumTopicLikes, forumTopics, postLikes } from '../../db/schema';
import { createTestContext, type TestContext } from '../../testing';

const SOME_ID = '00000000-0000-4000-8000-000000000000';

describe('форум и «Мне нравится»', () => {
  let t: TestContext;
  type Person = { token: string; profileId: string };
  let anya: Person;
  let boris: Person;
  let teacher: Person;
  let guest: Person;

  const member = async (role: Role, email: string, displayName: string): Promise<Person> => {
    const token = await t.registerAs(role, email);
    const saved = await t.app.inject({ method: 'PUT', url: '/v1/profile', headers: t.authed(token), payload: { displayName } });
    return { token, profileId: saved.json().profile.profileId as string };
  };
  const call = (method: string, url: string, who: Person, payload?: unknown) =>
    t.app.inject({ method: method as 'GET', url, headers: t.authed(who.token), ...(payload === undefined ? {} : { payload: payload as object }) });
  const ok = async (method: string, url: string, who: Person, payload?: unknown) => {
    const response = await call(method, url, who, payload);
    expect(response.statusCode, `${method} ${url} ${response.body}`).toBe(200);
    return response.json();
  };
  const likes = async (who: Person, query = '') => likesPageSchema.parse(await ok('GET', `/v1/me/likes${query}`, who));
  const newTopic = async (who: Person, title: string) => {
    await t.verifyAll();
    return forumTopicSchema.parse(await ok('POST', '/v1/forum/topics', who, { category: 'study', title, text: 'Текст темы', isQuestion: true }));
  };

  // Аня лайкает пост, комментарий, тему и сообщение — всё авторства Бориса
  const likeEverything = async () => {
    const post = await ok('POST', '/v1/posts', boris, { text: 'Пост Бориса' });
    const comment = await ok('POST', `/v1/posts/${post.postId}/comments`, boris, { text: 'Комментарий Бориса' });
    // Тема живёт по таймеру (по умолчанию 7 дней) — создаём её «в тот же день», что и лайки
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(Date.UTC(2027, 0, 1, 9, 0)));
    const topic = await newTopic(boris, 'Тема Бориса');
    const message = await ok('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris, { text: 'Сообщение Бориса' });
    const paths = [`/v1/posts/${post.postId}/like`, `/v1/posts/comments/${comment.commentId}/like`, `/v1/forum/topics/${topic.topicId}/like`, `/v1/forum/messages/${message.messageId}/like`];
    let minute = 0;
    for (const path of paths) {
      vi.setSystemTime(new Date(Date.UTC(2027, 0, 1, 10, (minute += 1))));
      await ok('PUT', path, anya);
    }
    vi.useRealTimers();
    return { post, comment, topic, message, paths };
  };
  const wipe = async () => {
    for (const table of [postLikes, commentLikes, forumTopicLikes, forumMessageLikes]) await t.db.delete(table);
  };

  beforeAll(async () => {
    t = await createTestContext();
    anya = await member('student', 'anya@example.com', 'Аня');
    boris = await member('student', 'boris@example.com', 'Борис');
    teacher = await member('teacher', 'teacher@example.com', 'Иван Петрович');
    guest = await member('guest', 'guest@example.com', 'Гость');
  });

  afterAll(async () => {
    vi.useRealTimers();
    await t.close();
  });

  it('все четыре вида лайков в списке: новые сверху, с переходом и фильтрами', async () => {
    await wipe();
    const made = await likeEverything();
    const all = await likes(anya);
    expect(all.items.map((item) => item.type)).toEqual(['forum_message', 'forum_topic', 'comment', 'post']);
    expect(all.items[0]).toMatchObject({ id: made.message.messageId, topicId: made.topic.topicId, contextTitle: 'Тема Бориса', text: 'Сообщение Бориса' });
    expect(all.items[2]).toMatchObject({ postId: made.post.postId, contextTitle: 'Пост Бориса' });
    expect(all.items[3]!.author.displayName).toBe('Борис');
    expect((await likes(anya, '?type=post')).items.map((item) => item.type)).toEqual(['post']);
    expect((await likes(anya, '?type=comment')).items.map((item) => item.type)).toEqual(['comment']);
    expect((await likes(anya, '?type=forum')).items.map((item) => item.type)).toEqual(['forum_message', 'forum_topic']);
    // Чужие лайки не видны
    expect((await likes(boris)).items).toEqual([]);
    await ok('GET', `/v1/me/likes/comment/${made.comment.commentId}`, anya);
    expect((await call('GET', `/v1/me/likes/comment/${made.comment.commentId}`, boris)).statusCode).toBe(404);
  });

  it('снятый лайк пропадает, счётчики верные', async () => {
    await wipe();
    const made = await likeEverything();
    for (const path of made.paths) expect(await ok('PUT', path, anya)).toEqual({ likeCount: 1, likedByMe: true });
    for (const path of made.paths) expect(await ok('DELETE', path, anya)).toEqual({ likeCount: 0, likedByMe: false });
    expect((await likes(anya)).items).toEqual([]);
  });

  it('удалённое автором пропадает: комментарий, сообщение, тема с сообщениями, пост с комментариями', async () => {
    await wipe();
    const first = await likeEverything();
    await ok('DELETE', `/v1/posts/comments/${first.comment.commentId}`, boris);
    await ok('DELETE', `/v1/forum/messages/${first.message.messageId}`, boris);
    expect((await likes(anya)).items.map((item) => item.type)).toEqual(['forum_topic', 'post']);
    expect((await call('GET', `/v1/me/likes/comment/${first.comment.commentId}`, anya)).json().error.message).toBe('Публикация удалена');

    await wipe();
    const second = await likeEverything();
    await ok('DELETE', `/v1/posts/${second.post.postId}`, boris);
    await ok('DELETE', `/v1/forum/topics/${second.topic.topicId}`, boris);
    expect((await likes(anya)).items).toEqual([]);
    for (const table of [postLikes, commentLikes, forumTopicLikes, forumMessageLikes]) expect(await t.db.select().from(table)).toEqual([]);
  });

  it('по 20 штук с подгрузкой, без повторов', async () => {
    await wipe();
    const topic = await newTopic(boris, 'Много сообщений');
    for (let n = 0; n < 23; n += 1) {
      const message = await ok('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris, { text: `№${n}` });
      await ok('PUT', `/v1/forum/messages/${message.messageId}/like`, anya);
    }
    const first = await likes(anya);
    const second = await likes(anya, `?cursor=${encodeURIComponent(first.nextCursor!)}`);
    expect([first.items.length, second.items.length, second.nextCursor]).toEqual([20, 3, null]);
    expect(new Set([...first.items, ...second.items].map((item) => item.id)).size).toBe(23);
    expect((await call('GET', '/v1/me/likes?cursor=x', anya)).statusCode).toBe(400);
  });

  it('чужое не удалить; автор темы может убрать сообщение в ней; лучший ответ отмечает автор вопроса', async () => {
    const topic = await newTopic(anya, 'Вопрос Ани');
    const message = await ok('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris, { text: 'Ответ' });
    expect((await call('DELETE', `/v1/forum/topics/${topic.topicId}`, boris)).statusCode).toBe(403);
    expect((await call('DELETE', `/v1/forum/messages/${message.messageId}`, teacher)).statusCode).toBe(403);
    expect((await call('PUT', `/v1/forum/topics/${topic.topicId}/best`, boris, { messageId: message.messageId })).statusCode).toBe(403);
    await ok('PUT', `/v1/forum/topics/${topic.topicId}/best`, anya, { messageId: message.messageId });
    const thread = forumThreadSchema.parse(await ok('GET', `/v1/forum/topics/${topic.topicId}`, boris));
    expect([thread.topic.bestMessageId, thread.topic.messageCount]).toEqual([message.messageId, 1]);
    await ok('DELETE', `/v1/forum/messages/${message.messageId}`, anya);
    expect((await call('POST', `/v1/forum/topics/${SOME_ID}/messages`, boris, { text: 'x' })).statusCode).toBe(404);
  });

  it('гость читает форум, но на каждом изменяющем запросе и в «Мне нравится» получает отказ', async () => {
    const topic = await newTopic(anya, 'Для гостя');
    await ok('GET', '/v1/forum/topics', guest);
    await ok('GET', `/v1/forum/topics/${topic.topicId}`, guest);
    const closed = t.routes.filter((route) => (route.url.startsWith('/v1/forum') && !['GET', 'HEAD'].includes(route.method)) || (route.url.startsWith('/v1/me/likes') && route.method === 'GET') || route.url.endsWith('/comments/:commentId/like'));
    expect(closed.length).toBeGreaterThanOrEqual(12);
    for (const route of closed) {
      const url = route.url.replace(':topicId', topic.topicId).replace(':messageId', SOME_ID).replace(':commentId', SOME_ID).replace(':type', 'post').replace(':id', SOME_ID);
      const response = await call(route.method, url, guest, ['GET', 'DELETE'].includes(route.method) ? undefined : { category: 'study', title: 'x', text: 'x', messageId: null });
      expect(response.statusCode, `${route.method} ${route.url}`).toBe(403);
      expect(response.json().error.code).toBe('forbidden');
    }
    expect(await t.db.select().from(forumTopics)).not.toEqual([]);
  });

  it('удаление аккаунта уносит его темы, сообщения и лайки', async () => {
    await wipe();
    await likeEverything();
    expect((await t.deleteAccountOf(boris.token)).statusCode).toBe(200);
    expect((await likes(anya)).items).toEqual([]);
    expect((await t.db.select().from(forumTopics)).some((row) => row.authorProfileId === boris.profileId)).toBe(false);
    expect((await t.db.select().from(forumMessages)).some((row) => row.authorProfileId === boris.profileId)).toBe(false);
  });
});
