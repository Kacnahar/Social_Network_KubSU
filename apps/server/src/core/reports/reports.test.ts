// «Забыли пароль?», активные сеансы, жалобы на профиль / объявление / форум и обращения в поддержку

import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { contentReports, sessions, supportRequestMedia, supportRequests } from '../../db/schema';
import { purgeUnusedMedia } from '../../maintenance';
import { resetCredentialAttempts } from '../auth/credentials';
import { createTestContext, type TestContext } from '../../testing';

const STUDENT = { role: 'student', lastName: 'Смирнова', firstName: 'Ольга', gender: 'female', birthDate: '2005-03-14' };
const PASSWORD = 'secret123';
const NEW_PASSWORD = 'better456';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');

describe('пароль, сеансы, жалобы, поддержка', () => {
  let t: TestContext;

  beforeAll(async () => {
    t = await createTestContext();
  });
  afterAll(async () => t.close());
  beforeEach(() => resetCredentialAttempts());

  const inject = (method: 'GET' | 'POST' | 'PUT' | 'DELETE', url: string, token?: string, payload?: unknown, userAgent?: string) =>
    t.app.inject({
      method,
      url,
      headers: { ...(token ? t.authed(token) : {}), ...(userAgent ? { 'user-agent': userAgent } : {}) },
      ...(payload === undefined ? {} : { payload: payload as object }),
    });
  const signUp = async (email: string): Promise<string> => {
    await inject('POST', '/v1/auth/start', undefined, { email, signup: STUDENT, password: PASSWORD });
    const verified = await inject('POST', '/v1/auth/verify', undefined, { email, code: t.mailer.lastCodeFor(email) });
    expect(verified.statusCode, verified.body).toBe(200);
    return verified.json().token;
  };
  const login = async (email: string, password: string, userAgent?: string) => inject('POST', '/v1/auth/login', undefined, { email, password }, userAgent);
  const profileIdOf = async (token: string) => (await inject('GET', '/v1/profile', token)).json().profile.profileId as string;

  describe('«Забыли пароль?»', () => {
    it('ответ одинаковый для существующей и несуществующей почты; письмо — только существующей', async () => {
      await signUp('reset-a@example.com');
      const sentBefore = t.mailer.sent.length;
      const known = await inject('POST', '/v1/auth/password/reset/start', undefined, { email: 'reset-a@example.com' });
      const unknown = await inject('POST', '/v1/auth/password/reset/start', undefined, { email: 'nobody-here@example.com' });
      expect(known.statusCode).toBe(200);
      expect(unknown.statusCode).toBe(200);
      expect(known.json()).toEqual(unknown.json());
      expect(t.mailer.sent.length).toBe(sentBefore + 1);
      // Повтор в ту же минуту — одинаковый отказ для обеих почт
      const knownAgain = await inject('POST', '/v1/auth/password/reset/start', undefined, { email: 'reset-a@example.com' });
      const unknownAgain = await inject('POST', '/v1/auth/password/reset/start', undefined, { email: 'nobody-here@example.com' });
      expect(knownAgain.statusCode).toBe(429);
      expect(unknownAgain.statusCode).toBe(429);
      expect(knownAgain.json()).toEqual(unknownAgain.json());
    });

    it('код + новый пароль: человек сразу входит, все старые сеансы завершены, старый пароль не подходит', async () => {
      const first = await signUp('reset-b@example.com');
      const second = (await login('reset-b@example.com', PASSWORD)).json().token as string;
      await inject('POST', '/v1/auth/password/reset/start', undefined, { email: 'reset-b@example.com' });
      const code = t.mailer.lastCodeFor('reset-b@example.com');
      const reset = await inject('POST', '/v1/auth/password/reset', undefined, { email: 'reset-b@example.com', code, newPassword: NEW_PASSWORD });
      expect(reset.statusCode, reset.body).toBe(200);
      const fresh = reset.json().token as string;
      expect((await inject('GET', '/v1/account', fresh)).statusCode).toBe(200);
      expect((await inject('GET', '/v1/account', first)).statusCode).toBe(401);
      expect((await inject('GET', '/v1/account', second)).statusCode).toBe(401);
      expect((await login('reset-b@example.com', PASSWORD)).statusCode).toBe(401);
      expect((await login('reset-b@example.com', NEW_PASSWORD)).statusCode).toBe(200);
      // Код одноразовый
      const again = await inject('POST', '/v1/auth/password/reset', undefined, { email: 'reset-b@example.com', code, newPassword: 'another789' });
      expect(again.statusCode).toBe(400);
    });

    it('не больше 5 попыток кода; неизвестная почта — «код не подошёл»; слабый пароль не принимается', async () => {
      await signUp('reset-c@example.com');
      await inject('POST', '/v1/auth/password/reset/start', undefined, { email: 'reset-c@example.com' });
      const code = t.mailer.lastCodeFor('reset-c@example.com');
      const weak = await inject('POST', '/v1/auth/password/reset', undefined, { email: 'reset-c@example.com', code, newPassword: '123' });
      expect(weak.statusCode).toBe(400);
      for (let i = 0; i < 5; i += 1) {
        const wrong = await inject('POST', '/v1/auth/password/reset', undefined, { email: 'reset-c@example.com', code: code === '111111' ? '222222' : '111111', newPassword: NEW_PASSWORD });
        expect(wrong.json().error.code).toBe('invalid_code');
      }
      // После 5 неверных даже верный код не подходит — и ответ тот же, что у почты без аккаунта
      const locked = await inject('POST', '/v1/auth/password/reset', undefined, { email: 'reset-c@example.com', code, newPassword: NEW_PASSWORD });
      expect(locked.json().error.code).toBe('invalid_code');
      const unknown = await inject('POST', '/v1/auth/password/reset', undefined, { email: 'nobody-else@example.com', code: '123456', newPassword: NEW_PASSWORD });
      expect(unknown.json().error.code).toBe('invalid_code');
    });

    it('не больше 15 попыток за сутки, даже с новыми кодами; для почты без аккаунта — так же', async () => {
      await signUp('reset-d@example.com');
      const tryCode = (email: string, code: string) => inject('POST', '/v1/auth/password/reset', undefined, { email, code, newPassword: NEW_PASSWORD });
      const answers = { known: [] as string[], unknown: [] as string[] };
      for (let round = 0; round < 4; round += 1) {
        resetCredentialAttempts();
        await inject('POST', '/v1/auth/password/reset/start', undefined, { email: 'reset-d@example.com' });
        const code = t.mailer.lastCodeFor('reset-d@example.com');
        for (let i = 0; i < 4; i += 1) {
          const wrong = code === '111111' ? '222222' : '111111';
          answers.known.push((await tryCode('reset-d@example.com', wrong)).json().error.code);
          answers.unknown.push((await tryCode('nobody-d@example.com', wrong)).json().error.code);
        }
      }
      expect(answers.known).toEqual(answers.unknown);
      expect(answers.known.slice(0, 15).every((code) => code === 'invalid_code')).toBe(true);
      expect(answers.known[15]).toBe('too_many_requests');
      // И верный новый код в этот день уже не поможет
      resetCredentialAttempts();
      await inject('POST', '/v1/auth/password/reset/start', undefined, { email: 'reset-d@example.com' });
      const fresh = await tryCode('reset-d@example.com', t.mailer.lastCodeFor('reset-d@example.com'));
      expect(fresh.statusCode).toBe(429);
    });

    it('вход после сброса попадает в «Историю входов»', async () => {
      await signUp('reset-e@example.com');
      await inject('POST', '/v1/auth/password/reset/start', undefined, { email: 'reset-e@example.com' });
      const reset = await inject('POST', '/v1/auth/password/reset', undefined, { email: 'reset-e@example.com', code: t.mailer.lastCodeFor('reset-e@example.com'), newPassword: NEW_PASSWORD });
      const token = reset.json().token as string;
      const logins = await inject('GET', '/v1/account/logins', token);
      expect(logins.statusCode, logins.body).toBe(200);
      expect(logins.json().logins.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('активные сеансы', () => {
    it('список своих устройств: это устройство первым, устройство и половина IP; чужих сеансов нет', async () => {
      const phone = await signUp('sessions-a@example.com');
      const laptop = (await login('sessions-a@example.com', PASSWORD, 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15')).json().token as string;
      await signUp('sessions-other@example.com');
      const list = await inject('GET', '/v1/account/sessions', laptop);
      expect(list.statusCode).toBe(200);
      const items = list.json().sessions as { id: string; device: string | null; place: string | null; current: boolean; lastActiveAt: string }[];
      expect(items).toHaveLength(2);
      expect(items[0]!.current).toBe(true);
      expect(items[0]!.device).toMatch(/Mac/);
      expect(items[0]!.place).toMatch(/\*/);
      expect(items[1]!.current).toBe(false);
      expect(JSON.stringify(list.json())).not.toContain('sessions-a@example.com');
      expect((await inject('GET', '/v1/account', phone)).statusCode).toBe(200);
    });

    it('«Завершить» выкидывает то устройство; текущий и чужой сеанс завершить нельзя', async () => {
      const phone = await signUp('sessions-b@example.com');
      const laptop = (await login('sessions-b@example.com', PASSWORD)).json().token as string;
      const stranger = await signUp('sessions-stranger@example.com');
      const items = (await inject('GET', '/v1/account/sessions', laptop)).json().sessions as { id: string; current: boolean }[];
      const current = items.find((item) => item.current)!;
      const other = items.find((item) => !item.current)!;
      expect((await inject('DELETE', `/v1/account/sessions/${current.id}`, laptop)).statusCode).toBe(400);
      expect((await inject('DELETE', `/v1/account/sessions/${other.id}`, stranger)).statusCode).toBe(404);
      expect((await inject('GET', '/v1/account', phone)).statusCode).toBe(200);
      expect((await inject('DELETE', `/v1/account/sessions/${other.id}`, laptop)).statusCode).toBe(200);
      expect((await inject('GET', '/v1/account', phone)).statusCode).toBe(401);
      expect((await inject('GET', '/v1/account', laptop)).statusCode).toBe(200);
      expect((await inject('GET', '/v1/account/sessions', laptop)).json().sessions).toHaveLength(1);
      // Настоящий идентификатор сеанса наружу не выходит
      const ids = (await t.db.select({ id: sessions.id }).from(sessions)).map((row) => row.id);
      expect(ids).not.toContain(other.id);
    });
  });

  describe('жалобы', () => {
    it('на профиль: сохраняется кто, на что, причина, текст и дата; повторная не дублируется; на себя нельзя', async () => {
      const me = await signUp('report-a@example.com');
      const target = await signUp('report-b@example.com');
      const targetId = await profileIdOf(target);
      const first = await inject('POST', `/v1/profiles/${targetId}/report`, me, { reason: 'Спам', details: 'рассылает рекламу' });
      expect(first.statusCode, first.body).toBe(200);
      const second = await inject('POST', `/v1/profiles/${targetId}/report`, me, { reason: 'Оскорбления' });
      expect(second.statusCode).toBe(200);
      const rows = await t.db.select().from(contentReports).where(eq(contentReports.targetId, targetId));
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ reporterProfileId: await profileIdOf(me), targetType: 'profile', targetAuthorProfileId: targetId, reason: 'Спам', details: 'рассылает рекламу', status: 'new' });
      expect(rows[0]!.createdAt).toBeInstanceOf(Date);
      expect((await inject('POST', `/v1/profiles/${await profileIdOf(me)}/report`, me, { reason: 'Спам' })).statusCode).toBe(400);
      expect((await inject('POST', `/v1/profiles/${targetId}/report`, me, { reason: '' })).statusCode).toBe(400);
      expect((await inject('POST', '/v1/profiles/00000000-0000-4000-8000-000000000000/report', me, { reason: 'Спам' })).statusCode).toBe(404);
    });

    it('гость пожаловаться не может (только смотрит)', async () => {
      const target = await signUp('report-g@example.com');
      const guest = (await inject('POST', '/v1/auth/guest')).json().token as string;
      expect((await inject('POST', `/v1/profiles/${await profileIdOf(target)}/report`, guest, { reason: 'Спам' })).statusCode).toBe(403);
    });

    it('кто заблокировал жалующегося — для него «не найден»', async () => {
      const me = await signUp('report-c@example.com');
      const blocker = await signUp('report-d@example.com');
      await inject('POST', `/v1/users/${await profileIdOf(me)}/block`, blocker);
      expect((await inject('POST', `/v1/profiles/${await profileIdOf(blocker)}/report`, me, { reason: 'Спам' })).statusCode).toBe(404);
    });

    it('на объявление, тему и сообщение форума: по одной записи с автором; на своё — нельзя', async () => {
      const author = await signUp('report-e@example.com');
      const reporter = await signUp('report-f@example.com');
      await t.verifyAll();
      const ad = await inject('POST', '/v1/ads', author, {
        type: 'item',
        title: 'Лампа',
        price: 500,
        details: { itemCategory: 'home', itemSubcategory: '0', condition: 'used', meetingPlace: 'campus' },
        contact: { phone: '9001234567', messengers: [] },
      });
      const adId = ad.json().adId as string;
      const topic = await inject('POST', '/v1/forum/topics', author, { category: 'study', title: 'Тема', isQuestion: false });
      const topicId = topic.json().topicId as string;
      const message = await inject('POST', `/v1/forum/topics/${topicId}/messages`, author, { text: 'сообщение' });
      const messageId = message.json().messageId as string;
      for (const url of [`/v1/ads/${adId}/report`, `/v1/forum/topics/${topicId}/report`, `/v1/forum/messages/${messageId}/report`]) {
        expect((await inject('POST', url, reporter, { reason: 'Спам' })).statusCode, url).toBe(200);
        expect((await inject('POST', url, reporter, { reason: 'Спам' })).statusCode, url).toBe(200);
        expect((await inject('POST', url, author, { reason: 'Спам' })).statusCode, url).toBe(400);
      }
      const authorId = await profileIdOf(author);
      const rows = await t.db.select().from(contentReports).where(eq(contentReports.targetAuthorProfileId, authorId));
      expect(rows.map((row) => row.targetType).sort()).toEqual(['ad', 'forum_message', 'forum_topic']);
      expect((await inject('POST', '/v1/ads/00000000-0000-4000-8000-000000000000/report', reporter, { reason: 'Спам' })).statusCode).toBe(404);
    });
  });

  describe('поддержка', () => {
    it('обращение сохраняется с темой, текстом, автором и скриншотами; чужой скриншот не подходит', async () => {
      const me = await signUp('support-a@example.com');
      const other = await signUp('support-b@example.com');
      const upload = (token: string) => t.app.inject({ method: 'POST', url: '/v1/media?purpose=support', headers: { ...t.authed(token), 'content-type': 'image/png' }, payload: PNG });
      const shot = await upload(me);
      expect(shot.statusCode, shot.body).toBe(200);
      const foreign = (await upload(other)).json().mediaId as string;
      const sent = await inject('POST', '/v1/support', me, { kind: 'problem', subject: 'bug', text: 'Не открывается лента', mediaIds: [shot.json().mediaId] });
      expect(sent.statusCode, sent.body).toBe(200);
      const [row] = await t.db.select().from(supportRequests).where(eq(supportRequests.text, 'Не открывается лента'));
      expect(row).toMatchObject({ kind: 'problem', subject: 'bug', status: 'new' });
      expect(row!.createdAt).toBeInstanceOf(Date);
      expect(await t.db.select().from(supportRequestMedia).where(eq(supportRequestMedia.requestId, row!.id))).toHaveLength(1);
      // Скриншот не открывается по общему адресу и не удаляется уборкой «неиспользованных фото» через сутки
      const shotId = shot.json().mediaId as string;
      expect((await t.app.inject({ method: 'GET', url: `/v1/media/${shotId}` })).statusCode).toBe(404);
      await purgeUnusedMedia({ db: t.db, media: t.media }, new Date(Date.now() + 2 * 24 * 60 * 60 * 1000));
      expect(await t.db.select().from(supportRequestMedia).where(eq(supportRequestMedia.requestId, row!.id))).toHaveLength(1);
      expect((await inject('POST', '/v1/support', me, { kind: 'support', subject: 'account', text: 'x', mediaIds: [foreign] })).statusCode).toBe(400);
      expect((await inject('POST', '/v1/support', me, { kind: 'support', subject: 'account', text: '   ' })).statusCode).toBe(400);
      expect((await inject('POST', '/v1/support', undefined, { kind: 'support', subject: 'account', text: 'x' })).statusCode).toBe(401);
    });

    it('удаление аккаунта удаляет и его обращения', async () => {
      const me = await signUp('support-c@example.com');
      await inject('POST', '/v1/support', me, { kind: 'support', subject: 'account', text: 'Удалите меня' });
      await inject('POST', '/v1/account/delete/start', me, { password: PASSWORD });
      const removed = await inject('DELETE', '/v1/account', me, { code: t.mailer.lastCodeFor('support-c@example.com') });
      expect(removed.statusCode, removed.body).toBe(200);
      expect(await t.db.select().from(supportRequests).where(eq(supportRequests.text, 'Удалите меня'))).toHaveLength(0);
    });
  });
});
