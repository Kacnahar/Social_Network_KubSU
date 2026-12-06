import {
  commentLiveEventSchema,
  commentRepliesPageSchema,
  commentSchema,
  commentsPageSchema,
  notificationsPageSchema,
  postSchema,
  postsPageSchema,
  type CommentLiveEvent,
  type Role,
} from '@app/shared';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mediaFiles, postComments, postLikes, postPhotos, postReports, posts, profileBlocks, profiles } from '../../db/schema';
import { createTestContext, type TestContext } from '../../testing';

const SOME_ID = '00000000-0000-4000-8000-000000000000';
const photo = (width = 640, height = 480) =>
  sharp({ create: { width, height, channels: 3, background: { r: 30, g: 140, b: 200 } } }).jpeg().toBuffer();

async function setup() {
  const t = await createTestContext();
  const member = async (role: Role, email: string, displayName: string) => {
    const token = await t.registerAs(role, email);
    const saved = await t.app.inject({ method: 'PUT', url: '/v1/profile', headers: t.authed(token), payload: { displayName } });
    return { token, profileId: saved.json().profile.profileId as string };
  };
  const upload = async (token: string, purpose = 'post', size: [number, number] = [640, 480]) => {
    const response = await t.app.inject({
      method: 'POST',
      url: `/v1/media?purpose=${purpose}`,
      headers: { ...t.authed(token), 'content-type': 'image/jpeg' },
      payload: await photo(...size),
    });
    return response.json().mediaId as string;
  };
  const call = (method: string, url: string, token: string, payload?: unknown) =>
    t.app.inject({ method: method as 'GET', url, headers: t.authed(token), ...(payload === undefined ? {} : { payload: payload as object }) });
  const publish = async (token: string, payload: Record<string, unknown>) => (await call('POST', '/v1/posts', token, payload)).json();
  return { t, member, upload, call, publish };
}

type Kit = Awaited<ReturnType<typeof setup>>;

describe('посты', () => {
  let k: Kit;
  let t: TestContext;
  let anya: { token: string; profileId: string };
  let boris: { token: string; profileId: string };
  let teacher: { token: string; profileId: string };
  let guest: { token: string; profileId: string };

  beforeAll(async () => {
    k = await setup();
    t = k.t;
    anya = await k.member('student', 'anya@example.com', 'Аня');
    boris = await k.member('student', 'boris@example.com', 'Борис');
    teacher = await k.member('teacher', 'teacher@example.com', 'Иван Петрович');
    guest = await k.member('guest', 'guest@example.com', 'Гость');
  });

  afterAll(async () => {
    await t.close();
  });

  describe('публикация', () => {
    it('пост с текстом виден автору и другим; автор — открытый профиль', async () => {
      const created = await k.call('POST', '/v1/posts', anya.token, { text: '  Привет, соцсеть!  ' });
      expect(created.statusCode).toBe(200);
      const post = postSchema.parse(created.json());
      expect(post).toMatchObject({
        text: 'Привет, соцсеть!',
        photos: [],
        likeCount: 0,
        likedByMe: false,
        commentCount: 0,
        canDelete: true,
        author: { profileId: anya.profileId, displayName: 'Аня', role: 'student', avatarUrl: null },
      });

      const seen = postSchema.parse((await k.call('GET', `/v1/posts/${post.postId}`, guest.token)).json());
      expect(seen.canDelete).toBe(false);
      expect(seen.text).toBe('Привет, соцсеть!');
    });

    it('фото прикрепляются в заданном порядке и отдаются картинками', async () => {
      const first = await k.upload(anya.token, 'post', [800, 400]);
      const second = await k.upload(anya.token, 'post', [300, 600]);
      const post = postSchema.parse(await k.publish(anya.token, { photoMediaIds: [second, first] }));
      expect(post.text).toBe('');
      expect(post.photos).toEqual([
        { url: `/v1/media/${second}`, width: 300, height: 600 },
        { url: `/v1/media/${first}`, width: 800, height: 400 },
      ]);
      expect((await t.app.inject({ method: 'GET', url: post.photos[0]!.url })).statusCode).toBe(200);
    });

    it('преподаватель тоже может публиковать', async () => {
      const post = await k.publish(teacher.token, { text: 'Консультация в четверг' });
      expect(post.author.role).toBe('teacher');
    });

    it('пустой пост и больше 10 фото отклоняются', async () => {
      for (const payload of [{}, { text: '   ' }, { photoMediaIds: Array.from({ length: 11 }, () => SOME_ID) }]) {
        const response = await k.call('POST', '/v1/posts', anya.token, payload);
        expect(response.statusCode).toBe(400);
        expect(response.json().error.code).toBe('validation_error');
      }
    });

    it('нельзя прикрепить чужое фото, аватар или фото из другого поста', async () => {
      const foreign = await k.upload(boris.token);
      const avatar = await k.upload(anya.token, 'avatar');
      const used = await k.upload(anya.token);
      await k.publish(anya.token, { photoMediaIds: [used] });
      for (const mediaId of [foreign, avatar, used, SOME_ID]) {
        const response = await k.call('POST', '/v1/posts', anya.token, { text: 'x', photoMediaIds: [mediaId] });
        expect(response.statusCode, mediaId).toBe(400);
      }
    });

    it('без заполненного профиля публиковать, лайкать и комментировать нельзя', async () => {
      const noProfile = await t.registerAs('student', 'noprofile@example.com');
      const post = await k.publish(anya.token, { text: 'пост' });
      for (const [method, url, payload] of [
        ['POST', '/v1/posts', { text: 'x' }],
        ['PUT', `/v1/posts/${post.postId}/like`, undefined],
        ['POST', `/v1/posts/${post.postId}/comments`, { text: 'x' }],
      ] as const) {
        const response = await k.call(method, url, noProfile, payload);
        expect(response.statusCode).toBe(409);
        expect(response.json().error.code).toBe('profile_required');
      }
      expect((await k.call('GET', `/v1/posts/${post.postId}`, noProfile)).statusCode).toBe(200);
    });

    it('без входа ничего не видно', async () => {
      expect((await t.app.inject({ method: 'GET', url: `/v1/posts/${SOME_ID}` })).statusCode).toBe(401);
      expect((await t.app.inject({ method: 'GET', url: `/v1/profiles/${anya.profileId}/posts` })).statusCode).toBe(401);
    });

    it('несуществующий пост — 404, кривой идентификатор — 400', async () => {
      expect((await k.call('GET', `/v1/posts/${SOME_ID}`, anya.token)).statusCode).toBe(404);
      expect((await k.call('GET', '/v1/posts/not-an-id', anya.token)).statusCode).toBe(400);
    });
  });

  describe('гость только смотрит', () => {
    it('получает отказ на КАЖДОМ запросе постов, который что-то меняет (кроме жалобы)', async () => {
      const post = await k.publish(anya.token, { text: 'пост' });
      const comment = (await k.call('POST', `/v1/posts/${post.postId}/comments`, anya.token, { text: 'комментарий' })).json();
      const changing = t.routes.filter(
        (route) => route.url.startsWith('/v1/posts') && !['GET', 'HEAD'].includes(route.method) && !route.url.endsWith('/report'),
      );
      expect(changing.length).toBeGreaterThanOrEqual(6);
      for (const route of changing) {
        const url = route.url.replace(':postId', post.postId).replace(':commentId', comment.commentId);
        const response = await k.call(route.method, url, guest.token, route.method === 'DELETE' ? undefined : { text: 'x' });
        expect(response.statusCode, `${route.method} ${route.url}`).toBe(403);
        expect(response.json().error.code).toBe('forbidden');
      }
      const after = postSchema.parse((await k.call('GET', `/v1/posts/${post.postId}`, guest.token)).json());
      expect([after.likeCount, after.commentCount]).toEqual([0, 1]);
    });

    it('но видит посты, комментарии и может пожаловаться', async () => {
      const post = await k.publish(anya.token, { text: 'пост' });
      expect((await k.call('GET', `/v1/posts/${post.postId}/comments`, guest.token)).statusCode).toBe(200);
      expect((await k.call('GET', `/v1/profiles/${anya.profileId}/posts`, guest.token)).statusCode).toBe(200);
      expect((await k.call('POST', `/v1/posts/${post.postId}/report`, guest.token, { reason: 'спам' })).statusCode).toBe(200);
    });
  });

  describe('лайки', () => {
    it('ставятся по одному от человека и снимаются; у каждого своё «нравится»', async () => {
      const post = await k.publish(anya.token, { text: 'пост' });
      const like = (token: string, method = 'PUT') => k.call(method, `/v1/posts/${post.postId}/like`, token);

      expect((await like(boris.token)).json()).toEqual({ likeCount: 1, likedByMe: true });
      expect((await like(boris.token)).json()).toEqual({ likeCount: 1, likedByMe: true });
      expect((await like(teacher.token)).json()).toEqual({ likeCount: 2, likedByMe: true });

      const forAnya = (await k.call('GET', `/v1/posts/${post.postId}`, anya.token)).json();
      expect([forAnya.likeCount, forAnya.likedByMe]).toEqual([2, false]);

      expect((await like(boris.token, 'DELETE')).json()).toEqual({ likeCount: 1, likedByMe: false });
      expect((await like(boris.token, 'DELETE')).json()).toEqual({ likeCount: 1, likedByMe: false });
    });

    it('лайк несуществующего поста — 404', async () => {
      expect((await k.call('PUT', `/v1/posts/${SOME_ID}/like`, boris.token)).statusCode).toBe(404);
    });
  });

  describe('комментарии', () => {
    it('идут от старых к новым; пустой и слишком длинный отклоняются', async () => {
      const post = await k.publish(anya.token, { text: 'пост' });
      const url = `/v1/posts/${post.postId}/comments`;
      await k.call('POST', url, boris.token, { text: 'первый' });
      await k.call('POST', url, teacher.token, { text: ' второй ' });
      expect((await k.call('POST', url, boris.token, { text: '   ' })).statusCode).toBe(400);
      expect((await k.call('POST', url, boris.token, { text: 'а'.repeat(1001) })).statusCode).toBe(400);

      const page = commentsPageSchema.parse((await k.call('GET', url, guest.token)).json());
      expect(page.comments.map((comment) => [comment.text, comment.author?.displayName])).toEqual([
        ['первый', 'Борис'],
        ['второй', 'Иван Петрович'],
      ]);
      expect(page.nextCursor).toBeNull();
      expect((await k.call('GET', `/v1/posts/${post.postId}`, anya.token)).json().commentCount).toBe(2);
    });

    it('удалить может автор комментария и автор поста, остальные — нет', async () => {
      const post = await k.publish(anya.token, { text: 'пост' });
      const url = `/v1/posts/${post.postId}/comments`;
      const mine = (await k.call('POST', url, boris.token, { text: 'мой' })).json();
      const other = (await k.call('POST', url, boris.token, { text: 'ещё' })).json();

      const forTeacher = (await k.call('GET', url, teacher.token)).json().comments;
      const forAnya = (await k.call('GET', url, anya.token)).json().comments;
      expect(forTeacher.map((comment: { canDelete: boolean }) => comment.canDelete)).toEqual([false, false]);
      expect(forAnya.map((comment: { canDelete: boolean }) => comment.canDelete)).toEqual([true, true]);

      expect((await k.call('DELETE', `/v1/posts/comments/${mine.commentId}`, teacher.token)).statusCode).toBe(403);
      expect((await k.call('DELETE', `/v1/posts/comments/${mine.commentId}`, boris.token)).statusCode).toBe(200);
      expect((await k.call('DELETE', `/v1/posts/comments/${other.commentId}`, anya.token)).statusCode).toBe(200);
      expect((await k.call('DELETE', `/v1/posts/comments/${other.commentId}`, anya.token)).statusCode).toBe(404);
      expect((await k.call('GET', url, anya.token)).json().comments).toEqual([]);
    });

    it('длинное обсуждение отдаётся порциями по 20', async () => {
      const post = await k.publish(anya.token, { text: 'пост' });
      const base = Date.now();
      await t.db.insert(postComments).values(
        Array.from({ length: 25 }, (_, index) => ({
          postId: post.postId,
          authorProfileId: boris.profileId,
          text: `№${index + 1}`,
          createdAt: new Date(base + index * 1000),
        })),
      );
      const url = `/v1/posts/${post.postId}/comments`;
      const first = commentsPageSchema.parse((await k.call('GET', url, anya.token)).json());
      expect(first.comments).toHaveLength(20);
      expect(first.comments[0]?.text).toBe('№1');
      const second = commentsPageSchema.parse(
        (await k.call('GET', `${url}?after=${encodeURIComponent(first.nextCursor!)}`, anya.token)).json(),
      );
      expect(second.comments.map((comment) => comment.text)).toEqual(['№21', '№22', '№23', '№24', '№25']);
      expect(second.nextCursor).toBeNull();
      expect((await k.call('GET', `${url}?after=мусор`, anya.token)).statusCode).toBe(400);
    });
  });

  describe('ветки комментариев', () => {
    const say = async (who: { token: string }, postId: string, text: string, parentId?: string) => {
      const response = await k.call('POST', `/v1/posts/${postId}/comments`, who.token, { text, ...(parentId ? { parentId } : {}) });
      expect(response.statusCode).toBe(200);
      return commentSchema.parse(response.json());
    };
    const threads = async (who: { token: string }, postId: string) =>
      commentsPageSchema.parse((await k.call('GET', `/v1/posts/${postId}/comments`, who.token)).json());
    const countOf = async (postId: string) => (await k.call('GET', `/v1/posts/${postId}`, anya.token)).json().commentCount;

    it('ответ и ответ на ответ: видно, кому ответили, чья ветка и кто автор поста', async () => {
      const post = await k.publish(anya.token, { text: 'пост' });
      const top = await say(boris, post.postId, 'комментарий');
      const reply = await say(anya, post.postId, 'ответ', top.commentId);
      const deep = await say(teacher, post.postId, 'ответ на ответ', reply.commentId);

      expect([top.parentId, top.rootId, top.replyTo, top.isPostAuthor]).toEqual([null, null, null, false]);
      expect([reply.parentId, reply.rootId, reply.isPostAuthor]).toEqual([top.commentId, top.commentId, true]);
      expect(reply.replyTo).toEqual({ profileId: boris.profileId, displayName: 'Борис' });
      expect([deep.parentId, deep.rootId]).toEqual([reply.commentId, top.commentId]);
      expect(deep.replyTo).toEqual({ profileId: anya.profileId, displayName: 'Аня' });

      const page = await threads(guest, post.postId);
      expect(page.comments).toHaveLength(1);
      const thread = page.comments[0]!;
      expect([thread.text, thread.replyCount, thread.repliesCursor]).toEqual(['комментарий', 1, null]);
      expect(thread.replies.map((item) => [item.text, item.replyCount, item.replyTo?.displayName])).toEqual([
        ['ответ', 1, 'Борис'],
        ['ответ на ответ', 0, 'Аня'],
      ]);
      expect(await countOf(post.postId)).toBe(3);
    });

    it('сразу приходят первые 3 ответа ветки, остальные — по «Показать ещё»', async () => {
      const post = await k.publish(anya.token, { text: 'пост' });
      const top = await say(boris, post.postId, 'верх');
      const base = Date.now();
      await t.db.insert(postComments).values(
        Array.from({ length: 56 }, (_, index) => ({
          postId: post.postId,
          authorProfileId: anya.profileId,
          parentId: top.commentId,
          rootId: top.commentId,
          text: `ответ ${index + 1}`,
          createdAt: new Date(base + (index + 1) * 1000),
        })),
      );
      await say(boris, post.postId, 'второй верхний');

      const page = await threads(anya, post.postId);
      expect(page.comments.map((item) => item.text)).toEqual(['верх', 'второй верхний']);
      const thread = page.comments[0]!;
      expect(thread.replies.map((item) => item.text)).toEqual(['ответ 1', 'ответ 2', 'ответ 3']);
      expect(thread.repliesCursor).not.toBeNull();
      expect([page.comments[1]!.replies, page.comments[1]!.repliesCursor]).toEqual([[], null]);

      const url = `/v1/posts/comments/${top.commentId}/replies`;
      const first = commentRepliesPageSchema.parse(
        (await k.call('GET', `${url}?after=${encodeURIComponent(thread.repliesCursor!)}`, guest.token)).json(),
      );
      expect(first.comments).toHaveLength(50);
      expect([first.comments[0]?.text, first.comments.at(-1)?.text]).toEqual(['ответ 4', 'ответ 53']);
      // Продолжить можно и по номеру любого ответа ветки
      const second = commentRepliesPageSchema.parse(
        (
          await k.call('GET', `/v1/posts/comments/${first.comments[0]!.commentId}/replies?after=${encodeURIComponent(first.nextCursor!)}`, anya.token)
        ).json(),
      );
      expect(second.comments.map((item) => item.text)).toEqual(['ответ 54', 'ответ 55', 'ответ 56']);
      expect(second.nextCursor).toBeNull();
      expect((await k.call('GET', `/v1/posts/comments/${SOME_ID}/replies`, anya.token)).statusCode).toBe(404);
    });

    it('родитель из другого поста, несуществующий родитель и гость — отказ', async () => {
      const post = await k.publish(anya.token, { text: 'пост' });
      const other = await k.publish(anya.token, { text: 'другой пост' });
      const elsewhere = await say(boris, other.postId, 'в другом посте');
      const url = `/v1/posts/${post.postId}/comments`;

      const wrongPost = await k.call('POST', url, boris.token, { text: 'ответ', parentId: elsewhere.commentId });
      expect([wrongPost.statusCode, wrongPost.json().error.code]).toEqual([400, 'validation_error']);
      expect((await k.call('POST', url, boris.token, { text: 'ответ', parentId: SOME_ID })).statusCode).toBe(404);
      expect((await k.call('POST', url, boris.token, { text: 'ответ', parentId: 'не номер' })).statusCode).toBe(400);

      const here = await say(boris, post.postId, 'здесь');
      const asGuest = await k.call('POST', url, guest.token, { text: 'ответ', parentId: here.commentId });
      expect([asGuest.statusCode, asGuest.json().error.code]).toEqual([403, 'forbidden']);
      // Читать ветку гость может
      expect((await k.call('GET', `/v1/posts/comments/${here.commentId}/replies`, guest.token)).statusCode).toBe(200);
      expect(await countOf(post.postId)).toBe(1);
    });

    it('удалённый комментарий с ответами остаётся в ветке без текста и автора; ответы не пропадают', async () => {
      const post = await k.publish(anya.token, { text: 'пост' });
      const top = await say(boris, post.postId, 'секрет');
      const reply = await say(teacher, post.postId, 'ответ', top.commentId);

      expect((await k.call('DELETE', `/v1/posts/comments/${top.commentId}`, boris.token)).statusCode).toBe(200);
      const thread = (await threads(boris, post.postId)).comments[0]!;
      expect([thread.deleted, thread.text, thread.author, thread.canDelete, thread.replyCount]).toEqual([true, '', null, false, 1]);
      expect(thread.replies.map((item) => [item.text, item.replyTo])).toEqual([['ответ', null]]);
      expect(JSON.stringify(thread)).not.toContain('секрет');
      expect(await countOf(post.postId)).toBe(1);

      // Удалённому нельзя ответить, его нельзя удалить ещё раз и на него нельзя пожаловаться
      expect((await k.call('POST', `/v1/posts/${post.postId}/comments`, anya.token, { text: 'поздно', parentId: top.commentId })).statusCode).toBe(404);
      expect((await k.call('DELETE', `/v1/posts/comments/${top.commentId}`, boris.token)).statusCode).toBe(404);
      expect((await k.call('POST', `/v1/posts/comments/${top.commentId}/report`, anya.token, {})).statusCode).toBe(404);

      // Когда удалён последний ответ, пустая «заглушка» тоже исчезает
      expect((await k.call('DELETE', `/v1/posts/comments/${reply.commentId}`, teacher.token)).statusCode).toBe(200);
      expect((await threads(boris, post.postId)).comments).toEqual([]);
      expect(await countOf(post.postId)).toBe(0);
    });

    it('комментарий без ответов удаляется совсем, счётчик ответов родителя уменьшается', async () => {
      const post = await k.publish(anya.token, { text: 'пост' });
      const top = await say(boris, post.postId, 'верх');
      const reply = await say(teacher, post.postId, 'ответ', top.commentId);
      await k.call('DELETE', `/v1/posts/comments/${reply.commentId}`, anya.token);
      const thread = (await threads(anya, post.postId)).comments[0]!;
      expect([thread.deleted, thread.replyCount, thread.replies]).toEqual([false, 0, []]);
      expect(await countOf(post.postId)).toBe(1);
    });

    it('заблокированные не могут отвечать друг другу и комментировать посты друг друга; о блокировке им не сообщают', async () => {
      const post = await k.publish(anya.token, { text: 'пост Ани' });
      const borisPost = await k.publish(boris.token, { text: 'пост Бориса' });
      const neutral = await k.publish(teacher.token, { text: 'пост преподавателя' });
      const anyaThere = await say(anya, neutral.postId, 'Аня у преподавателя');
      const borisThere = await say(boris, neutral.postId, 'Борис у преподавателя');
      const underBoris = await say(teacher, neutral.postId, 'ответ Борису', borisThere.commentId);
      const anyaReply = await say(anya, neutral.postId, 'ответ Ани преподавателю', underBoris.commentId);
      await say(teacher, neutral.postId, 'под ответом Ани', anyaReply.commentId);

      expect((await k.call('POST', `/v1/users/${boris.profileId}/block`, anya.token)).statusCode).toBe(200);
      try {
        const attempts: [string, string, Record<string, unknown>][] = [
          [boris.token, post.postId, { text: 'под постом Ани' }],
          [anya.token, borisPost.postId, { text: 'под постом Бориса' }],
          [boris.token, neutral.postId, { text: 'ответ Ане', parentId: anyaThere.commentId }],
          [anya.token, neutral.postId, { text: 'ответ Борису', parentId: borisThere.commentId }],
        ];
        // Как и везде при блокировке (T114): «такого нет», а не «вас заблокировали»
        for (const [token, postId, payload] of attempts) {
          const response = await k.call('POST', `/v1/posts/${postId}/comments`, token, payload);
          expect([response.statusCode, response.json().error.code]).toEqual([404, 'not_found']);
        }
        // Под чужим постом, не отвечая друг другу, писать можно
        await say(boris, neutral.postId, 'просто комментарий');

        // Борис не видит верхний комментарий Ани, а её ответ внутри чужой ветки выглядит удалённым — ответы под ним целы
        const forBoris = await threads(boris, neutral.postId);
        expect(forBoris.comments.map((item) => item.text)).toEqual(['Борис у преподавателя', 'просто комментарий']);
        const all = commentRepliesPageSchema.parse((await k.call('GET', `/v1/posts/comments/${borisThere.commentId}/replies`, boris.token)).json());
        expect(all.comments.map((item) => [item.text, item.deleted, item.author?.displayName ?? null, item.replyTo?.displayName ?? null])).toEqual([
          ['ответ Борису', false, 'Иван Петрович', 'Борис'],
          ['', true, null, 'Иван Петрович'],
          ['под ответом Ани', false, 'Иван Петрович', null],
        ]);
        expect(JSON.stringify(all)).not.toContain('ответ Ани');
        // Ветка Ани для Бориса не существует
        expect((await k.call('GET', `/v1/posts/comments/${anyaThere.commentId}/replies`, boris.token)).statusCode).toBe(404);
      } finally {
        await k.call('DELETE', `/v1/users/${boris.profileId}/block`, anya.token);
      }
      await say(boris, post.postId, 'после разблокировки');
    });

    it('уведомления идут через общий список: автору комментария — «ответ», автору поста — «комментарий»; себе — ничего', async () => {
      const list = async (who: { token: string }) => notificationsPageSchema.parse((await k.call('GET', '/v1/notifications', who.token)).json()).notifications;
      const about = async (who: { token: string }, postId: string) =>
        (await list(who)).filter((item) => item.targetId === postId).map((item) => [item.type, item.actor?.displayName ?? null, item.preview]);

      const post = await k.publish(anya.token, { text: 'пост' });
      const own = await say(anya, post.postId, 'сама себе');
      const top = await say(boris, post.postId, 'верхний');
      expect(await about(anya, post.postId)).toEqual([['post_comment', 'Борис', 'верхний']]);

      // Преподаватель отвечает Борису: Борису — «ответ на комментарий», Ане как автору поста — «комментарий»
      const reply = await say(teacher, post.postId, 'ответ Борису', top.commentId);
      expect(await about(boris, post.postId)).toEqual([['comment_reply', 'Иван Петрович', 'ответ Борису']]);
      expect((await about(anya, post.postId)).map((item) => item[0])).toEqual(['post_comment', 'post_comment']);

      // Борис отвечает Ане под её же постом: одно уведомление («ответ»), а не два
      await say(boris, post.postId, 'ответ автору', own.commentId);
      expect((await about(anya, post.postId)).map((item) => item[0])).toEqual(['comment_reply', 'post_comment', 'post_comment']);
      // Ответ самому себе уведомлений не даёт
      await say(boris, post.postId, 'сам себе', top.commentId);
      expect(await about(boris, post.postId)).toHaveLength(1);

      // Удалённый ответ уносит своё уведомление
      await k.call('DELETE', `/v1/posts/comments/${reply.commentId}`, teacher.token);
      expect(await about(boris, post.postId)).toEqual([]);
    });
  });

  describe('комментарии в реальном времени', () => {
    // Настоящее соединение с настоящим сервером на свободном порту
    let address = '';
    beforeAll(async () => {
      address = (await t.app.listen({ port: 0, host: '127.0.0.1' })).replace(/^http/, 'ws');
    });
    const open = (postId: string) =>
      new Promise<WebSocket>((resolve, reject) => {
        const socket = new WebSocket(`${address}/v1/posts/${postId}/comments/live`);
        socket.addEventListener('open', () => resolve(socket));
        socket.addEventListener('error', () => reject(new Error('соединение не открылось')));
      });
    // Подключиться к посту и дождаться, пока сервер примет токен
    const listen = async (who: { token: string }, postId: string) => {
      const socket = await open(postId);
      const events: CommentLiveEvent[] = [];
      socket.addEventListener('message', (message) => events.push(commentLiveEventSchema.parse(JSON.parse(String(message.data)))));
      socket.send(JSON.stringify({ token: who.token }));
      await vi.waitFor(() => expect(events[0]).toEqual({ type: 'ready' }));
      return { events, close: () => socket.close() };
    };

    it('новый комментарий и удаление сразу приходят всем, кто открыл этот пост, и только им', async () => {
      const post = await k.publish(anya.token, { text: 'пост' });
      const other = await k.publish(anya.token, { text: 'другой пост' });
      const forAnya = await listen(anya, post.postId);
      const forGuest = await listen(guest, post.postId);
      const elsewhere = await listen(boris, other.postId);

      const top = (await k.call('POST', `/v1/posts/${post.postId}/comments`, boris.token, { text: 'привет' })).json();
      const reply = (await k.call('POST', `/v1/posts/${post.postId}/comments`, teacher.token, { text: 'ответ', parentId: top.commentId })).json();
      await vi.waitFor(() => expect([forAnya.events.length, forGuest.events.length]).toEqual([3, 3]));

      const added = (events: CommentLiveEvent[]) => events.flatMap((event) => (event.type === 'comment_added' ? [event.comment] : []));
      expect(added(forGuest.events).map((comment) => [comment.text, comment.parentId, comment.replyTo?.displayName ?? null])).toEqual([
        ['привет', null, null],
        ['ответ', top.commentId, 'Борис'],
      ]);
      // «Могу удалить» считается для каждого зрителя: автор поста может, гость — нет
      expect(added(forAnya.events).map((comment) => comment.canDelete)).toEqual([true, true]);
      expect(added(forGuest.events).map((comment) => comment.canDelete)).toEqual([false, false]);

      await k.call('DELETE', `/v1/posts/comments/${reply.commentId}`, teacher.token);
      await vi.waitFor(() => expect(forGuest.events.at(-1)).toEqual({ type: 'comment_removed', commentId: reply.commentId }));
      expect(elsewhere.events).toEqual([{ type: 'ready' }]);

      // Кто закрыл пост, больше ничего не получает
      forGuest.close();
      await k.call('POST', `/v1/posts/${post.postId}/comments`, boris.token, { text: 'ещё' });
      await vi.waitFor(() => expect(forAnya.events).toHaveLength(5));
      expect(forGuest.events).toHaveLength(4);
      forAnya.close();
      elsewhere.close();
    });

    it('без верного токена и для несуществующего поста соединение закрывается; обычный запрос — отказ', async () => {
      const post = await k.publish(anya.token, { text: 'пост' });
      const closedWith = async (postId: string, firstMessage: string) => {
        const socket = await open(postId);
        const code = new Promise<number>((resolve) => socket.addEventListener('close', (event) => resolve(event.code)));
        socket.send(firstMessage);
        return code;
      };
      expect(await closedWith(post.postId, JSON.stringify({ token: 'чужой' }))).toBe(4401);
      expect(await closedWith(post.postId, 'не json')).toBe(4401);
      expect(await closedWith(SOME_ID, JSON.stringify({ token: anya.token }))).toBe(4404);

      const url = `/v1/posts/${post.postId}/comments/live`;
      expect((await t.app.inject({ method: 'GET', url })).statusCode).toBe(401);
      expect((await k.call('GET', url, anya.token)).statusCode).toBe(400);
    });
  });

  describe('жалобы', () => {
    it('жалоба записывается один раз от человека; на несуществующее — 404', async () => {
      const post = await k.publish(anya.token, { text: 'пост' });
      const comment = (await k.call('POST', `/v1/posts/${post.postId}/comments`, anya.token, { text: 'к' })).json();
      const before = (await t.db.select().from(postReports)).length;

      await k.call('POST', `/v1/posts/${post.postId}/report`, boris.token, { reason: 'оскорбление' });
      await k.call('POST', `/v1/posts/${post.postId}/report`, boris.token, { reason: 'ещё раз' });
      await k.call('POST', `/v1/posts/${post.postId}/report`, teacher.token);
      await k.call('POST', `/v1/posts/comments/${comment.commentId}/report`, boris.token, {});
      expect((await t.db.select().from(postReports)).length).toBe(before + 3);

      expect((await k.call('POST', `/v1/posts/${SOME_ID}/report`, boris.token, {})).statusCode).toBe(404);
    });
  });
});

describe('посты: список, удаление', () => {
  it('посты человека идут от новых к старым порциями по 20', async () => {
    const k = await setup();
    const anya = await k.member('student', 'anya@example.com', 'Аня');
    const boris = await k.member('student', 'boris@example.com', 'Борис');
    const base = Date.now();
    await k.t.db.insert(posts).values(
      Array.from({ length: 25 }, (_, index) => ({ authorProfileId: anya.profileId, text: `пост ${index + 1}`, createdAt: new Date(base + index * 1000) })),
    );
    await k.publish(boris.token, { text: 'чужой' });

    const url = `/v1/profiles/${anya.profileId}/posts`;
    const first = postsPageSchema.parse((await k.call('GET', url, boris.token)).json());
    expect(first.posts).toHaveLength(20);
    expect(first.posts[0]?.text).toBe('пост 25');
    const second = postsPageSchema.parse((await k.call('GET', `${url}?before=${encodeURIComponent(first.nextCursor!)}`, boris.token)).json());
    expect(second.posts.map((post) => post.text)).toEqual(['пост 5', 'пост 4', 'пост 3', 'пост 2', 'пост 1']);
    expect(second.nextCursor).toBeNull();
    expect((await k.call('GET', `/v1/profiles/${SOME_ID}/posts`, boris.token)).statusCode).toBe(404);
    await k.t.close();
  });

  it('удалить пост может только автор; вместе с постом исчезают фото, лайки и комментарии', async () => {
    const k = await setup();
    const anya = await k.member('student', 'anya@example.com', 'Аня');
    const boris = await k.member('student', 'boris@example.com', 'Борис');
    const post = await k.publish(anya.token, { text: 'с фото', photoMediaIds: [await k.upload(anya.token), await k.upload(anya.token)] });
    await k.call('PUT', `/v1/posts/${post.postId}/like`, boris.token);
    await k.call('POST', `/v1/posts/${post.postId}/comments`, boris.token, { text: 'класс' });
    expect(k.t.media.files.size).toBe(2);

    const denied = await k.call('DELETE', `/v1/posts/${post.postId}`, boris.token);
    expect(denied.statusCode).toBe(403);

    expect((await k.call('DELETE', `/v1/posts/${post.postId}`, anya.token)).statusCode).toBe(200);
    expect((await k.call('GET', `/v1/posts/${post.postId}`, boris.token)).statusCode).toBe(404);
    for (const table of [posts, postPhotos, postLikes, postComments, mediaFiles]) {
      expect(await k.t.db.select().from(table)).toHaveLength(0);
    }
    expect(k.t.media.files.size).toBe(0);
    await k.t.close();
  });

  it('удаление аккаунта стирает его посты, фото, лайки и комментарии, а чужое не трогает', async () => {
    const k = await setup();
    const anya = await k.member('student', 'anya@example.com', 'Аня');
    const boris = await k.member('student', 'boris@example.com', 'Борис');
    await k.publish(anya.token, { text: 'пост Ани', photoMediaIds: [await k.upload(anya.token)] });
    const borisPost = await k.publish(boris.token, { text: 'пост Бориса', photoMediaIds: [await k.upload(boris.token)] });
    await k.call('PUT', `/v1/posts/${borisPost.postId}/like`, anya.token);
    await k.call('POST', `/v1/posts/${borisPost.postId}/comments`, anya.token, { text: 'от Ани' });

    expect((await k.t.deleteAccountOf(anya.token)).statusCode).toBe(200);

    expect((await k.t.db.select().from(profiles)).map((row) => row.displayName)).toEqual(['Борис']);
    expect((await k.t.db.select().from(posts)).map((row) => row.text)).toEqual(['пост Бориса']);
    expect(await k.t.db.select().from(postLikes)).toHaveLength(0);
    expect(await k.t.db.select().from(postComments)).toHaveLength(0);
    expect(k.t.media.files.size).toBe(1);
    const left = (await k.call('GET', `/v1/posts/${borisPost.postId}`, boris.token)).json();
    expect([left.likeCount, left.commentCount, left.photos.length]).toEqual([0, 0, 1]);
    await k.t.close();
  });

  it('удаление аккаунта: его комментарий с чужими ответами остаётся «заглушкой», чужие ответы целы', async () => {
    const k = await setup();
    const anya = await k.member('student', 'anya@example.com', 'Аня');
    const boris = await k.member('student', 'boris@example.com', 'Борис');
    const post = await k.publish(boris.token, { text: 'пост Бориса' });
    const url = `/v1/posts/${post.postId}/comments`;
    const top = (await k.call('POST', url, anya.token, { text: 'от Ани' })).json();
    await k.call('POST', url, boris.token, { text: 'ответ Бориса', parentId: top.commentId });
    const lonely = (await k.call('POST', url, boris.token, { text: 'верхний Бориса' })).json();
    await k.call('POST', url, anya.token, { text: 'ответ Ани', parentId: lonely.commentId });

    expect((await k.t.deleteAccountOf(anya.token)).statusCode).toBe(200);

    const page = commentsPageSchema.parse((await k.call('GET', url, boris.token)).json());
    expect(page.comments.map((item) => [item.deleted, item.text, item.replyCount, item.replies.map((reply) => reply.text)])).toEqual([
      [true, '', 1, ['ответ Бориса']],
      [false, 'верхний Бориса', 0, []],
    ]);
    expect((await k.call('GET', `/v1/posts/${post.postId}`, boris.token)).json().commentCount).toBe(2);
    await k.t.close();
  });
});
