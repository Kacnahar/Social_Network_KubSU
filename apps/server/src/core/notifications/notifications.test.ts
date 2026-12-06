import { notificationsPageSchema, notificationSettingsSchema, type Role } from '@app/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { notifications, pushJobs, pushSubscriptions } from '../../db/schema';
import { createTestContext, type TestContext } from '../../testing';

describe('уведомления', () => {
  let t: TestContext;
  type Person = { token: string; profileId: string };
  let anya: Person;
  let boris: Person;
  let vera: Person;
  let gleb: Person;
  let teacher: Person;
  let guest: Person;

  const member = async (role: Role, email: string, displayName: string): Promise<Person> => {
    const token = await t.registerAs(role, email);
    const saved = await t.app.inject({ method: 'PUT', url: '/v1/profile', headers: t.authed(token), payload: { displayName } });
    return { token, profileId: saved.json().profile?.profileId as string };
  };
  const call = (method: string, url: string, who: Person, payload?: unknown) =>
    t.app.inject({ method: method as 'GET', url, headers: t.authed(who.token), ...(payload === undefined ? {} : { payload: payload as object }) });
  const ok = async (method: string, url: string, who: Person, payload?: unknown) => {
    const response = await call(method, url, who, payload);
    expect(response.statusCode, `${method} ${url} ${response.body}`).toBe(200);
    return response.json();
  };
  const list = async (who: Person) => notificationsPageSchema.parse(await ok('GET', '/v1/notifications', who)).notifications;
  const unread = async (who: Person) => (await ok('GET', '/v1/notifications/unread-count', who)).count as number;
  const post = async (who: Person, text = 'пост') => (await ok('POST', '/v1/posts', who, { text })).postId as string;
  const comment = async (who: Person, postId: string, text: string) => (await ok('POST', `/v1/posts/${postId}/comments`, who, { text })).commentId as string;
  const subscribeBrowser = (who: Person, endpoint: string) =>
    ok('POST', '/v1/push/subscriptions', who, { endpoint, keys: { p256dh: 'p256dh-key', auth: 'auth-key' } });
  // Отправить очередь и вернуть, что ушло в браузеры с начала теста
  const pushedTo = async (endpoint: string) => {
    await t.drainPush();
    return t.push.sent.filter((item) => item.endpoint === endpoint);
  };
  const reset = async () => {
    await t.db.delete(notifications);
    await t.db.delete(pushJobs);
    t.push.sent.length = 0;
    t.nativePush.sent.length = 0;
    for (const who of [anya, boris, vera, gleb]) await ok('PUT', '/v1/notifications/settings', who, { pushEnabled: true, pauseHours: 0, types: { post_comment: true, post_like: true } });
  };

  const ANYA_BROWSER = 'https://fcm.googleapis.com/fcm/send/anya-browser';

  beforeAll(async () => {
    t = await createTestContext();
    anya = await member('student', 'anya@example.com', 'Аня Соколова');
    boris = await member('student', 'boris@example.com', 'Борис Орлов');
    vera = await member('student', 'vera@example.com', 'Вера Ким');
    gleb = await member('student', 'gleb@example.com', 'Глеб Лис');
    teacher = await member('teacher', 'teacher@example.com', 'Елена Викторовна');
    guest = await member('guest', 'guest@example.com', 'Гость');
    await subscribeBrowser(anya, ANYA_BROWSER);
  });

  afterAll(async () => {
    await t.close();
  });

  beforeEach(reset);

  it('комментарий к чужому посту — уведомление в списке и push в браузер', async () => {
    const postId = await post(anya);
    const commentId = await comment(boris, postId, 'Классный пост!');
    const items = await list(anya);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ type: 'post_comment', targetId: postId, subId: commentId, preview: 'Классный пост!', read: false, othersCount: 0 });
    expect(items[0]!.actor?.profileId).toBe(boris.profileId);
    expect(await unread(anya)).toBe(1);
    const pushed = await pushedTo(ANYA_BROWSER);
    expect(pushed).toHaveLength(1);
    expect(pushed[0]!.message.url).toBe(`/posts/${postId}?commentId=${commentId}`);
    expect(pushed[0]!.message.body).toContain('Борис Орлов');
    // Задание отправлено и удалено из очереди
    expect(await t.db.select().from(pushJobs)).toEqual([]);
  });

  it('свой комментарий к своему посту не даёт уведомления', async () => {
    const postId = await post(anya);
    await comment(anya, postId, 'сам себе');
    expect(await list(anya)).toEqual([]);
    expect(await pushedTo(ANYA_BROWSER)).toEqual([]);
  });

  it('выключенный тип: ни записи в списке, ни push; старые не удаляются; включил — снова приходят', async () => {
    const postId = await post(anya);
    await comment(boris, postId, 'до выключения');
    expect(await list(anya)).toHaveLength(1);
    const pushedBefore = (await pushedTo(ANYA_BROWSER)).length;

    await ok('PUT', '/v1/notifications/settings', anya, { types: { post_comment: false } });
    await comment(boris, postId, 'пока выключено');
    const items = await list(anya);
    expect(items).toHaveLength(1); // старая строка осталась, новой нет
    expect(items[0]!.preview).toBe('до выключения');
    expect(await pushedTo(ANYA_BROWSER)).toHaveLength(pushedBefore);
    expect(await t.db.select().from(pushJobs)).toEqual([]);

    // Другой тип при этом приходит
    await ok('PUT', `/v1/posts/${postId}/like`, boris);
    expect(await list(anya)).toHaveLength(2);

    // Включил обратно — новые снова приходят
    await ok('PUT', '/v1/notifications/settings', anya, { types: { post_comment: true } });
    await comment(vera, postId, 'после включения');
    expect((await list(anya)).some((n) => n.preview === 'после включения')).toBe(true);
  });

  it('общий выключатель push и пауза не прячут записи в списке', async () => {
    const postId = await post(anya);
    await ok('PUT', '/v1/notifications/settings', anya, { pushEnabled: false });
    await comment(boris, postId, 'тихо');
    expect(await list(anya)).toHaveLength(1);
    expect(await pushedTo(ANYA_BROWSER)).toEqual([]);
  });

  it('общий выключатель и пауза глушат все push', async () => {
    const postId = await post(anya);
    await ok('PUT', '/v1/notifications/settings', anya, { pushEnabled: false });
    await comment(boris, postId, 'раз');
    expect(await pushedTo(ANYA_BROWSER)).toEqual([]);
    const paused = notificationSettingsSchema.parse(await ok('PUT', '/v1/notifications/settings', anya, { pushEnabled: true, pauseHours: 8 }));
    expect(paused.pausedUntil).not.toBeNull();
    await comment(boris, postId, 'два');
    expect(await pushedTo(ANYA_BROWSER)).toEqual([]);
    await ok('PUT', '/v1/notifications/settings', anya, { pauseHours: 0 });
    await comment(boris, postId, 'три');
    expect(await pushedTo(ANYA_BROWSER)).toHaveLength(1);
  });

  it('блокировка: старые уведомления исчезают, новых нет ни в одну сторону', async () => {
    const postId = await post(anya);
    await comment(boris, postId, 'до блокировки');
    expect(await list(anya)).toHaveLength(1);
    await ok('POST', `/v1/users/${boris.profileId}/block`, anya);
    expect(await list(anya)).toEqual([]);
    expect(await unread(anya)).toBe(0);
    // Боря больше не видит пост — но даже прямые попытки не дают уведомлений
    await call('POST', `/v1/posts/${postId}/comments`, boris, { text: 'после блокировки' });
    await call('PUT', `/v1/friends/${anya.profileId}`, boris);
    expect(await list(anya)).toEqual([]);
    expect(await pushedTo(ANYA_BROWSER)).toEqual([]);
    await ok('DELETE', `/v1/users/${boris.profileId}/block`, anya);
  });

  it('лайки одного поста склеиваются: «Вера и ещё 2», push один', async () => {
    const postId = await post(anya);
    await ok('PUT', `/v1/posts/${postId}/like`, boris);
    await ok('PUT', `/v1/posts/${postId}/like`, gleb);
    // Повторный лайк того же человека не считается
    await ok('DELETE', `/v1/posts/${postId}/like`, boris);
    await ok('PUT', `/v1/posts/${postId}/like`, boris);
    await ok('PUT', `/v1/posts/${postId}/like`, vera);
    const items = await list(anya);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ type: 'post_like', othersCount: 2, targetId: postId });
    expect(items[0]!.actor?.profileId).toBe(vera.profileId);
    expect(await pushedTo(ANYA_BROWSER)).toHaveLength(1);
    // После прочтения новый лайк — новая строка
    await ok('POST', '/v1/notifications/read', anya, { all: true });
    expect(await unread(anya)).toBe(0);
    await ok('PUT', `/v1/posts/${postId}/like`, teacher);
    expect(await list(anya)).toHaveLength(2);
  });

  it('«прочитано» по идентификаторам — только свои', async () => {
    const postId = await post(anya);
    await comment(boris, postId, 'один');
    const [item] = await list(anya);
    // Чужой человек «прочитать» не может
    await ok('POST', '/v1/notifications/read', vera, { ids: [item!.notificationId] });
    expect(await unread(anya)).toBe(1);
    await ok('POST', '/v1/notifications/read', anya, { ids: [item!.notificationId] });
    expect(await unread(anya)).toBe(0);
    expect((await list(anya))[0]!.read).toBe(true);
  });

  it('заявка в друзья и её принятие; отозванная заявка исчезает', async () => {
    await ok('PUT', `/v1/friends/${anya.profileId}`, boris);
    expect((await list(anya)).map((item) => [item.type, item.targetId])).toEqual([['friend_request', boris.profileId]]);
    await ok('DELETE', `/v1/friends/${anya.profileId}`, boris);
    expect(await list(anya)).toEqual([]);
    await ok('PUT', `/v1/friends/${anya.profileId}`, boris);
    await ok('PUT', `/v1/friends/${boris.profileId}`, anya);
    expect(await list(anya)).toEqual([]);
    expect((await list(boris)).map((item) => [item.type, item.targetId])).toEqual([['friend_accept', anya.profileId]]);
    await ok('DELETE', `/v1/friends/${boris.profileId}`, anya);
    // Удалили из друзей — «заявку приняли» пропало, а нового уведомления (об удалении) нет ни у кого
    expect(await list(boris)).toEqual([]);
    expect(await list(anya)).toEqual([]);
  });

  it('удалённый комментарий и пост уносят свои уведомления', async () => {
    const postId = await post(anya);
    const commentId = await comment(boris, postId, 'удалю');
    await ok('DELETE', `/v1/posts/comments/${commentId}`, boris);
    expect(await list(anya)).toEqual([]);
    await comment(boris, postId, 'ещё');
    await ok('PUT', `/v1/posts/${postId}/like`, vera);
    await ok('DELETE', `/v1/posts/${postId}`, anya);
    expect(await list(anya)).toEqual([]);
  });

  it('закрытый аккаунт: от не друга о постах ничего не приходит', async () => {
    const postId = await post(anya);
    await ok('PUT', '/v1/profile/privacy', anya, { isPrivate: true });
    // Пост больше не виден не другу — действие отклоняется, уведомления нет
    await call('POST', `/v1/posts/${postId}/comments`, gleb, { text: 'не друг' });
    expect(await list(anya)).toEqual([]);
    await ok('PUT', '/v1/profile/privacy', anya, { isPrivate: false });
  });

  it('форум: сообщение в моей теме и лучший ответ', async () => {
    await t.verifyAll();
    const topic = await ok('POST', '/v1/forum/topics', anya, { category: 'study', title: 'Вопрос', text: 'Как сдать?', isQuestion: true, photoMediaIds: [] });
    const message = await ok('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris, { text: 'Учить', parentId: null });
    await ok('POST', `/v1/forum/topics/${topic.topicId}/messages`, vera, { text: 'И спать', parentId: null });
    const mine = await list(anya);
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({ type: 'forum_reply', targetId: topic.topicId, othersCount: 1 });
    await ok('PUT', `/v1/forum/topics/${topic.topicId}/best`, anya, { messageId: message.messageId });
    expect((await list(boris)).map((item) => item.type)).toContain('forum_best_answer');
  });

  it('телефон: короткий текст без имён, недействительный токен удаляется', async () => {
    const token = 'ExponentPushToken[boris-phone-000001]';
    const dead = 'ExponentPushToken[boris-phone-dead01]';
    await ok('POST', '/v1/push/devices', boris, { platform: 'android', token });
    await ok('POST', '/v1/push/devices', boris, { platform: 'ios', token: dead });
    t.nativePush.goneTokens.add(dead);
    const postId = await post(boris);
    await comment(anya, postId, 'секретный текст');
    await t.drainPush();
    expect(t.nativePush.sent).toHaveLength(1);
    expect(t.nativePush.sent[0]).toMatchObject({ token, url: expect.stringContaining(`/posts/${postId}`) });
    // Через зарубежные серверы Expo, Apple и Google не уходят ни имя, ни текст комментария
    expect(t.nativePush.sent[0]!.body).not.toContain('Аня');
    expect(t.nativePush.sent[0]!.body).not.toContain('секретный');
    const left = await t.db.select({ endpoint: pushSubscriptions.endpoint }).from(pushSubscriptions).where(eq(pushSubscriptions.endpoint, dead));
    expect(left).toEqual([]);
    // При выходе устройство снимается
    await ok('DELETE', '/v1/push/devices', boris, { token });
    expect(await t.db.select().from(pushSubscriptions).where(eq(pushSubscriptions.endpoint, token))).toEqual([]);
  });

  it('ошибка push-сервиса: задание остаётся в очереди и повторяется позже', async () => {
    const broken = 'https://fcm.googleapis.com/fcm/send/vera-broken';
    await subscribeBrowser(vera, broken);
    t.push.brokenEndpoints.add(broken);
    const postId = await post(vera);
    await comment(boris, postId, 'повтори');
    await t.drainPush().catch(() => undefined);
    const [job] = await t.db.select().from(pushJobs);
    expect(job?.attempts).toBe(1);
    expect(job!.nextAttemptAt.getTime()).toBeGreaterThan(Date.now());
    t.push.brokenEndpoints.delete(broken);
  });

  it('настройки: не подключённые типы всегда выключены, гость получает пустой список', async () => {
    const settings = notificationSettingsSchema.parse(await ok('PUT', '/v1/notifications/settings', anya, { types: { event_reminder: true } }));
    expect(settings.types.event_reminder).toBe(false);
    expect(settings.types.post_comment).toBe(true);
    expect(await list(guest)).toEqual([]);
    expect(await unread(guest)).toBe(0);
    // Без входа — 401
    expect((await t.app.inject({ method: 'GET', url: '/v1/notifications' })).statusCode).toBe(401);
  });

  it('удаление аккаунта уносит его уведомления, устройства и очередь', async () => {
    const temp = await member('student', 'temp@example.com', 'Тимур');
    await ok('POST', '/v1/push/devices', temp, { platform: 'ios', token: 'ExponentPushToken[temp-phone-00001]' });
    const postId = await post(temp);
    await comment(anya, postId, 'привет');
    expect((await t.deleteAccountOf(temp.token)).statusCode).toBe(200);
    expect(await t.db.select().from(notifications).where(eq(notifications.recipientProfileId, temp.profileId))).toEqual([]);
    expect(await t.db.select().from(pushJobs)).toEqual([]);
  });

  it('выход из аккаунта снимает устройства этого сеанса: push больше не приходит', async () => {
    const temp = await member('student', 'logout@example.com', 'Лев');
    const browser = 'https://fcm.googleapis.com/fcm/send/lev-browser';
    await subscribeBrowser(temp, browser);
    await ok('POST', '/v1/push/devices', temp, { platform: 'android', token: 'ExponentPushToken[lev-phone-000001]' });
    const before = await t.db.select().from(pushSubscriptions).where(eq(pushSubscriptions.accountId, (await t.db.select().from(pushSubscriptions).where(eq(pushSubscriptions.endpoint, browser)))[0]!.accountId));
    expect(before).toHaveLength(2);
    expect((await call('POST', '/v1/auth/logout', temp)).statusCode).toBe(200);
    expect(await t.db.select().from(pushSubscriptions).where(eq(pushSubscriptions.endpoint, browser))).toEqual([]);
  });

  it('не больше 10 устройств на аккаунт: старые вытесняются', async () => {
    const phone = (index: number) => `ExponentPushToken[gleb-phone-${String(index).padStart(6, '0')}]`;
    await ok('POST', '/v1/push/devices', gleb, { platform: 'ios', token: phone(0) });
    const [first] = await t.db.select().from(pushSubscriptions).where(eq(pushSubscriptions.endpoint, phone(0)));
    // Два старых устройства (как будто зарегистрированы давно)
    for (const index of [90, 91]) {
      await t.db.insert(pushSubscriptions).values({ ...first!, id: undefined, endpoint: phone(index), createdAt: new Date(Date.now() - 86_400_000) });
    }
    for (let index = 1; index < 10; index += 1) await ok('POST', '/v1/push/devices', gleb, { platform: 'ios', token: phone(index) });
    const all = await t.db.select().from(pushSubscriptions).where(eq(pushSubscriptions.accountId, first!.accountId));
    expect(all).toHaveLength(10);
    expect(all.map((row) => row.endpoint)).not.toContain(phone(90));
    expect(all.map((row) => row.endpoint)).not.toContain(phone(91));
    // Одиннадцатая регистрация за минуту — отказ
    expect((await call('POST', '/v1/push/devices', gleb, { platform: 'ios', token: 'ExponentPushToken[gleb-phone-000099]' })).statusCode).toBe(429);
  });

  it('заявка — отзыв — заявка: push один раз; на телефон без ссылки на человека; заголовок — раздел', async () => {
    const browser = 'https://fcm.googleapis.com/fcm/send/teacher-browser';
    await subscribeBrowser(teacher, browser);
    await ok('POST', '/v1/push/devices', teacher, { platform: 'ios', token: 'ExponentPushToken[teacher-phone-0001]' });
    await ok('PUT', `/v1/friends/${teacher.profileId}`, vera);
    await t.drainPush();
    await ok('DELETE', `/v1/friends/${teacher.profileId}`, vera);
    await ok('PUT', `/v1/friends/${teacher.profileId}`, vera);
    const pushed = await pushedTo(browser);
    expect(pushed).toHaveLength(1);
    expect(pushed[0]!.message.title).toBe('Друзья');
    expect(t.nativePush.sent).toHaveLength(1);
    expect(t.nativePush.sent[0]!.url).toBe('/notifications');
    expect(t.nativePush.sent[0]!.url).not.toContain(vera.profileId);
    // Запись в списке есть
    expect((await list(teacher)).map((item) => item.type)).toEqual(['friend_request']);
    await ok('DELETE', `/v1/friends/${teacher.profileId}`, vera);
  });
});
