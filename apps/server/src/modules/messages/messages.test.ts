import { randomUUID } from 'node:crypto';
import { serverEventSchema, type Role } from '@app/shared';
import { eq } from 'drizzle-orm';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import WebSocket from 'ws';
import { dmConversations, dmMessages, pushJobs } from '../../db/schema';
import { createTestContext, type TestContext } from '../../testing';
import { viewingKey } from './service';

const SOME_ID = '00000000-0000-4000-8000-000000000000';
const photo = () => sharp({ create: { width: 32, height: 32, channels: 3, background: { r: 200, g: 20, b: 30 } } }).png().toBuffer();
let seq = 0;
const clientId = () => `test-${(seq += 1)}-abcdef`;

describe('личные сообщения', () => {
  let t: TestContext;
  type Person = { token: string; profileId: string };
  let anya: Person;
  let boris: Person;
  let vera: Person;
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
  const open = async (who: Person, peer: Person): Promise<string> => (await ok('POST', '/v1/messages/conversations', who, { profileId: peer.profileId })).conversationId;
  const send = (who: Person, conversationId: string, body: object) => call('POST', `/v1/messages/conversations/${conversationId}/messages`, who, { clientId: clientId(), ...body });
  const history = async (who: Person, conversationId: string) => (await ok('GET', `/v1/messages/conversations/${conversationId}/messages`, who)).messages;

  beforeAll(async () => {
    t = await createTestContext();
    anya = await member('student', 'anya@example.com', 'Аня Соколова');
    boris = await member('student', 'boris@example.com', 'Борис Орлов');
    vera = await member('student', 'vera@example.com', 'Вера Ким');
    teacher = await member('teacher', 'teacher@example.com', 'Елена Викторовна');
    guest = await member('guest', 'guest@example.com', 'Гость');
  });

  afterAll(async () => {
    await t.close();
  });

  it('гость получает отказ на КАЖДОМ адресе сообщений', async () => {
    const routes = t.routes.filter((route) => route.url.startsWith('/v1/messages') && route.method !== 'HEAD' && !route.url.endsWith('/ws'));
    expect(routes.length).toBeGreaterThanOrEqual(12);
    for (const route of routes) {
      const response = await call(route.method, route.url.replace(/:[a-zA-Z]+/g, SOME_ID), guest, route.method === 'GET' ? undefined : {});
      expect(response.statusCode, `${route.method} ${route.url}`).toBe(403);
    }
    // И написать гостю тоже нельзя: для других его будто нет
    expect((await call('POST', '/v1/messages/conversations', anya, { profileId: guest.profileId })).statusCode).toBe(404);
  });

  it('переписка: отправить, список, непрочитанные, прочитано', async () => {
    const conversationId = await open(anya, boris);
    expect(await open(boris, anya)).toBe(conversationId);
    // Пустая переписка в списке не видна
    expect((await ok('GET', '/v1/messages/conversations', boris)).conversations).toEqual([]);

    const sent = await send(anya, conversationId, { text: '  Привет!  ' });
    expect(sent.statusCode).toBe(200);
    expect(sent.json()).toMatchObject({ text: 'Привет!', mine: true, read: false });

    const list = (await ok('GET', '/v1/messages/conversations', boris)).conversations;
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ conversationId, unread: 1, canWrite: true, peer: { displayName: 'Аня Соколова', role: 'student' } });
    expect(list[0].lastMessage).toMatchObject({ text: 'Привет!', mine: false });
    expect((await ok('GET', '/v1/messages/unread', boris)).count).toBe(1);

    await ok('POST', `/v1/messages/conversations/${conversationId}/read`, boris, { messageId: sent.json().messageId });
    expect((await ok('GET', '/v1/messages/unread', boris)).count).toBe(0);
    expect((await history(anya, conversationId))[0]).toMatchObject({ read: true });
    // Чужая переписка — «не найдено»
    expect((await call('GET', `/v1/messages/conversations/${conversationId}/messages`, vera)).statusCode).toBe(404);
  });

  it('повтор отправки с той же меткой не создаёт второе сообщение', async () => {
    const conversationId = await open(anya, vera);
    const body = { clientId: 'repeat-123456', text: 'один раз' };
    const first = await ok('POST', `/v1/messages/conversations/${conversationId}/messages`, anya, body);
    const second = await ok('POST', `/v1/messages/conversations/${conversationId}/messages`, anya, body);
    expect(second.messageId).toBe(first.messageId);
    expect(await t.db.select().from(dmMessages).where(eq(dmMessages.conversationId, conversationId))).toHaveLength(1);
    expect((await send(anya, conversationId, {})).statusCode).toBe(400);
  });

  it('ответ, изменение, реакция, удаление у себя и у всех', async () => {
    const conversationId = await open(anya, boris);
    const original = (await send(boris, conversationId, { text: 'Вопрос' })).json();
    const reply = (await send(anya, conversationId, { text: 'Ответ', replyToId: original.messageId })).json();
    expect(reply.replyTo).toMatchObject({ messageId: original.messageId, mine: false, senderName: 'Борис Орлов', text: 'Вопрос' });

    // Изменить можно только своё
    expect((await call('PUT', `/v1/messages/messages/${original.messageId}`, anya, { text: 'чужое' })).statusCode).toBe(403);
    const edited = await ok('PUT', `/v1/messages/messages/${reply.messageId}`, anya, { text: 'Исправленный ответ' });
    expect(edited.editedAt).not.toBeNull();

    const reacted = await ok('PUT', `/v1/messages/messages/${original.messageId}/reaction`, anya, { emoji: '❤️' });
    expect(reacted.reactions).toEqual([{ emoji: '❤️', mine: true }]);
    expect((await history(boris, conversationId)).find((m: { messageId: string }) => m.messageId === original.messageId).reactions).toEqual([{ emoji: '❤️', mine: false }]);

    // Удалить у себя: у собеседника остаётся
    await ok('DELETE', `/v1/messages/messages/${original.messageId}`, anya, { forAll: false });
    expect((await history(anya, conversationId)).map((m: { messageId: string }) => m.messageId)).not.toContain(original.messageId);
    expect((await history(boris, conversationId)).map((m: { messageId: string }) => m.messageId)).toContain(original.messageId);
    // У всех — только своё
    expect((await call('DELETE', `/v1/messages/messages/${original.messageId}`, anya, { forAll: true })).statusCode).toBe(404);
    expect((await call('DELETE', `/v1/messages/messages/${original.messageId}`, vera, { forAll: true })).statusCode).toBe(404);
    await ok('DELETE', `/v1/messages/messages/${reply.messageId}`, anya, { forAll: true });
    expect((await history(boris, conversationId)).map((m: { messageId: string }) => m.messageId)).not.toContain(reply.messageId);
  });

  it('блокировка в любую сторону запрещает писать', async () => {
    const conversationId = await open(anya, boris);
    const before = (await send(boris, conversationId, { text: 'Старое' })).json();
    await ok('POST', `/v1/users/${boris.profileId}/block`, anya);
    // Старые сообщения при блокировке тоже не меняются
    expect((await call('PUT', `/v1/messages/messages/${before.messageId}`, boris, { text: 'Переписал' })).statusCode).toBe(403);
    const fromBlocked = await send(boris, conversationId, { text: 'Почему?' });
    expect(fromBlocked.statusCode).toBe(403);
    expect(fromBlocked.json().error.key).toBe('messages.cannotWrite');
    expect((await send(anya, conversationId, { text: 'нет' })).statusCode).toBe(403);
    const view = await ok('GET', `/v1/messages/conversations/${conversationId}`, boris);
    expect(view).toMatchObject({ canWrite: false, cannotWriteReason: 'blocked' });
    // Тот, кто меня заблокировал, — «не найден», новую переписку не открыть
    expect((await call('POST', '/v1/messages/conversations', boris, { profileId: anya.profileId })).statusCode).toBe(404);
    await ok('DELETE', `/v1/users/${boris.profileId}/block`, anya);
    expect((await send(boris, conversationId, { text: 'Снова можно' })).statusCode).toBe(200);
  });

  it('третий человек не видит чужую переписку, сообщения, медиафайлы и не ставит реакции', async () => {
    const conversationId = await open(anya, boris);
    const message = (await send(anya, conversationId, { text: 'Только нам двоим' })).json();
    for (const [method, url, payload] of [
      ['GET', `/v1/messages/conversations/${conversationId}`, undefined],
      ['GET', `/v1/messages/conversations/${conversationId}/messages`, undefined],
      ['GET', `/v1/messages/conversations/${conversationId}/media?kind=photos`, undefined],
      ['POST', `/v1/messages/conversations/${conversationId}/messages`, { clientId: clientId(), text: 'влез' }],
      ['POST', `/v1/messages/conversations/${conversationId}/read`, { messageId: message.messageId }],
      ['PUT', `/v1/messages/messages/${message.messageId}/reaction`, { emoji: '👍' }],
      ['PUT', `/v1/messages/messages/${message.messageId}`, { text: 'чужое' }],
      ['DELETE', `/v1/messages/messages/${message.messageId}`, { forAll: false }],
    ] as const) {
      expect((await call(method, url, vera, payload)).statusCode, `${method} ${url}`).toBe(404);
    }
    // И переслать чужое сообщение в свою переписку нельзя
    const own = await open(vera, anya);
    expect((await send(vera, own, { forwardOf: message.messageId })).statusCode).toBe(404);
  });

  it('файл сохраняется с расширением по настоящему типу', async () => {
    const conversationId = await open(anya, boris);
    const file = await t.app.inject({
      method: 'POST',
      url: '/v1/messages/files',
      headers: { ...t.authed(anya.token), 'content-type': 'application/octet-stream', 'x-file-type': 'text/plain' },
      payload: Buffer.from('<html><script>alert(1)</script></html>'),
    });
    expect(file.statusCode, file.body).toBe(200);
    const sent = await send(anya, conversationId, { attachments: [{ kind: 'file', id: file.json().fileId, name: 'invoice.html' }] });
    expect(sent.statusCode, sent.body).toBe(200);
    expect(sent.json().attachments[0]).toMatchObject({ kind: 'file', name: 'invoice.txt' });
  });

  it('загрузка файла без входа отклоняется до чтения тела', async () => {
    const response = await t.app.inject({ method: 'POST', url: '/v1/messages/files', headers: { 'content-type': 'application/octet-stream', 'x-file-type': 'application/pdf' }, payload: Buffer.from('%PDF-1.4') });
    expect(response.statusCode).toBe(401);
    // На других адресах такие тела не принимаются
    const other = await t.app.inject({ method: 'PUT', url: '/v1/profile', headers: { ...t.authed(anya.token), 'content-type': 'application/octet-stream' }, payload: Buffer.from('x') });
    expect(other.statusCode).toBe(415);
  });

  it('«Кто может писать мне»: друзья и никто; ответить тому, кто написал сам, можно', async () => {
    await ok('PUT', '/v1/profile/privacy', vera, { messages: 'friends' });
    expect((await ok('GET', '/v1/profile', vera)).privacy.messages).toBe('friends');
    const conversationId = await open(teacher, vera);
    const denied = await send(teacher, conversationId, { text: 'Здравствуйте' });
    expect(denied.statusCode).toBe(403);
    expect(denied.json().error.key).toBe('messages.friendsOnly');
    expect((await ok('GET', `/v1/messages/conversations/${conversationId}`, teacher)).cannotWriteReason).toBe('friends_only');

    // Вера написала сама — преподаватель может ответить
    expect((await send(vera, conversationId, { text: 'Добрый день' })).statusCode).toBe(200);
    expect((await send(teacher, conversationId, { text: 'Здравствуйте' })).statusCode).toBe(200);

    await ok('PUT', '/v1/profile/privacy', boris, { messages: 'nobody' });
    const toBoris = await open(teacher, boris);
    expect((await send(teacher, toBoris, { text: 'x' })).json().error.key).toBe('messages.nobody');
    await ok('PUT', '/v1/profile/privacy', boris, { messages: 'all' });
    await ok('PUT', '/v1/profile/privacy', vera, { messages: 'all' });
  });

  it('значок «Преподаватель»: роль собеседника приходит в переписке', async () => {
    const conversationId = await open(anya, teacher);
    expect((await ok('GET', `/v1/messages/conversations/${conversationId}`, anya)).peer.role).toBe('teacher');
  });

  it('поделиться публикацией, профилем и событием: карточка; скрытое — «недоступно»', async () => {
    const conversationId = await open(anya, boris);
    const post = await ok('POST', '/v1/posts', vera, { text: 'Пост Веры' });
    const shared = (await send(anya, conversationId, { share: { type: 'post', id: post.postId } })).json();
    expect(shared.share).toMatchObject({ type: 'post', id: post.postId, available: true, authorName: 'Вера Ким', text: 'Пост Веры' });
    const profileCard = (await send(anya, conversationId, { share: { type: 'profile', id: vera.profileId } })).json();
    expect(profileCard.share).toMatchObject({ type: 'profile', available: true, displayName: 'Вера Ким' });

    // Вера закрыла аккаунт: Борис ей не друг — для него карточка недоступна
    await ok('PUT', '/v1/profile/privacy', vera, { isPrivate: true });
    const seenByBoris = (await history(boris, conversationId)).find((m: { messageId: string }) => m.messageId === shared.messageId);
    expect(seenByBoris.share).toMatchObject({ available: false, text: null });
    await ok('PUT', '/v1/profile/privacy', vera, { isPrivate: false });
    expect((await send(anya, conversationId, { share: { type: 'post', id: SOME_ID } })).statusCode).toBe(404);
  });

  it('фото, файлы и «Медиафайлы»; файл скачивает только участник', async () => {
    const conversationId = await open(anya, boris);
    const upload = await t.app.inject({ method: 'POST', url: '/v1/media?purpose=message', headers: { ...t.authed(anya.token), 'content-type': 'image/png' }, payload: await photo() });
    expect(upload.statusCode).toBe(200);
    const pdf = Buffer.from('%PDF-1.4\nтестовый файл');
    const file = await t.app.inject({
      method: 'POST',
      url: '/v1/messages/files',
      headers: { ...t.authed(anya.token), 'content-type': 'application/octet-stream', 'x-file-type': 'application/pdf', 'x-file-name': encodeURIComponent('Конспект.pdf') },
      payload: pdf,
    });
    expect(file.statusCode, file.body).toBe(200);
    const fake = await t.app.inject({
      method: 'POST',
      url: '/v1/messages/files',
      headers: { ...t.authed(anya.token), 'content-type': 'application/octet-stream', 'x-file-type': 'application/pdf' },
      payload: Buffer.from('<script>alert(1)</script>'),
    });
    expect(fake.statusCode).toBe(415);

    const sent = await send(anya, conversationId, {
      text: 'Материалы https://example.com/lecture',
      attachments: [
        { kind: 'photo', id: upload.json().mediaId },
        { kind: 'file', id: file.json().fileId, name: 'Конспект.pdf' },
      ],
    });
    expect(sent.statusCode, sent.body).toBe(200);
    expect(sent.json().attachments).toMatchObject([{ kind: 'photo' }, { kind: 'file', name: 'Конспект.pdf', mime: 'application/pdf' }]);
    // То же вложение второй раз не прикрепить; чужое — тоже
    expect((await send(anya, conversationId, { attachments: [{ kind: 'photo', id: upload.json().mediaId }] })).statusCode).toBe(400);
    expect((await send(boris, conversationId, { attachments: [{ kind: 'file', id: file.json().fileId }] })).statusCode).toBe(400);

    const fileId = file.json().fileId as string;
    const download = await call('GET', `/v1/messages/files/${fileId}`, boris);
    expect(download.statusCode).toBe(200);
    expect(download.rawPayload.equals(pdf)).toBe(true);
    expect((await call('GET', `/v1/messages/files/${fileId}`, vera)).statusCode).toBe(404);
    // По общему адресу фото файл не отдаётся
    expect((await t.app.inject({ method: 'GET', url: `/v1/media/${fileId}` })).statusCode).toBe(404);

    const media = (kind: string) => ok('GET', `/v1/messages/conversations/${conversationId}/media?kind=${kind}`, boris);
    expect((await media('photos')).items).toHaveLength(1);
    expect((await media('files')).items[0]).toMatchObject({ name: 'Конспект.pdf' });
    expect((await media('links')).items[0]).toMatchObject({ url: 'https://example.com/lecture' });
  });

  it('пересылка копирует сообщение с пометкой «Переслано от»', async () => {
    const source = await open(anya, boris);
    const original = (await send(boris, source, { text: 'Пересылаемое' })).json();
    const target = await open(anya, vera);
    const forwarded = (await send(anya, target, { forwardOf: original.messageId })).json();
    expect(forwarded).toMatchObject({ text: 'Пересылаемое', forwardedFrom: 'Борис Орлов' });
    // Из чужой переписки переслать нельзя
    expect((await send(vera, target, { forwardOf: original.messageId })).statusCode).toBe(404);
  });

  it('push: приходит, но не когда переписка открыта и не «без звука»', async () => {
    const conversationId = await open(anya, boris);
    const jobs = async () => (await t.db.select().from(pushJobs)).length;
    await new Promise((resolve) => setTimeout(resolve, 100));
    const before = await jobs();
    await send(anya, conversationId, { text: 'push 1' });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(await jobs()).toBe(before + 1);
    const last = (await t.db.select().from(pushJobs)).at(-1)!;
    // На телефон — без имени и текста
    expect(last.payload.nativeBody).not.toContain('Аня');
    expect(last.payload.nativeBody).not.toContain('push 1');

    await t.bus.markPresent(viewingKey(boris.profileId, conversationId), 'test-connection');
    await send(anya, conversationId, { text: 'push 2' });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(await jobs()).toBe(before + 1);
    await t.bus.markAbsent(viewingKey(boris.profileId, conversationId), 'test-connection');

    await ok('PUT', `/v1/messages/conversations/${conversationId}/mute`, boris, { muted: true });
    await send(anya, conversationId, { text: 'push 3' });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(await jobs()).toBe(before + 1);
    // «Без звука» не считается в общем счётчике
    expect((await ok('GET', '/v1/messages/conversations', boris)).conversations.find((c: { conversationId: string }) => c.conversationId === conversationId).muted).toBe(true);
    await ok('PUT', `/v1/messages/conversations/${conversationId}/mute`, boris, { muted: false });
  });

  it('очистить историю — только у себя', async () => {
    const conversationId = await open(vera, boris);
    await send(vera, conversationId, { text: 'до очистки' });
    await ok('POST', `/v1/messages/conversations/${conversationId}/clear`, boris);
    expect(await history(boris, conversationId)).toEqual([]);
    expect((await history(vera, conversationId)).length).toBe(1);
  });

  // Живое соединение проверяем настоящим сервером на свободном порту
  let address: string | null = null;
  const connect = async () => {
    address ??= (await t.app.listen({ port: 0, host: '127.0.0.1' })).replace('http', 'ws');
    const ws = new WebSocket(`${address}/v1/messages/ws`);
    await new Promise((resolve, reject) => {
      ws.once('open', resolve);
      ws.once('error', reject);
    });
    return ws;
  };

  it('поиск по переписке: без учёта регистра, по части слова, только текст и только участнику', async () => {
    const lena = await member('student', 'lena-search@example.com', 'Лена');
    const oleg = await member('student', 'oleg-search@example.com', 'Олег');
    const conversationId = await open(lena, oleg);
    const ids: string[] = [];
    for (const [who, text] of [[lena, 'Завтра ЭКЗАМЕН по матану'], [oleg, 'Какой экзамен?'], [lena, 'привет'], [oleg, 'Экзаменационный билет'], [lena, '100% скидка_на кофе']] as const) {
      const sent = await send(who, conversationId, { text });
      expect(sent.statusCode, sent.body).toBe(200);
      ids.push(sent.json().messageId);
    }
    // GIF без текста не находится
    const gif = { id: 'g1', title: 'экзамен', url: 'https://media1.gifs.ru/g1.webp', previewUrl: 'https://media1.gifs.ru/g1s.webp', width: 100, height: 100 };
    expect((await send(oleg, conversationId, { gif })).statusCode).toBe(200);
    const search = (who: Person, q: string) => call('GET', `/v1/messages/conversations/${conversationId}/search?q=${encodeURIComponent(q)}`, who);

    const found = await search(lena, 'экзам');
    expect(found.statusCode, found.body).toBe(200);
    // От новых к старым
    expect(found.json()).toEqual({ total: 3, matches: [ids[3], ids[1], ids[0]].map((messageId) => ({ messageId, createdAt: expect.any(String) })) });
    expect((await search(oleg, '  ЭкЗаМеН  ')).json().total).toBe(3);
    expect((await search(lena, 'нет такого')).json()).toEqual({ total: 0, matches: [] });
    // % и _ ищутся как обычные знаки
    expect((await search(lena, '%')).json().matches).toEqual([{ messageId: ids[4], createdAt: expect.any(String) }]);
    expect((await search(lena, 'а_н')).json().total).toBe(1);
    expect((await search(lena, 'и_т')).json().total).toBe(0);
    // Пустой и слишком длинный запрос — 400
    expect((await search(lena, '   ')).statusCode).toBe(400);
    expect((await search(lena, 'а'.repeat(101))).statusCode).toBe(400);
    // Чужая и несуществующая переписка — 404
    expect((await search(vera, 'экзам')).statusCode).toBe(404);
    expect((await call('GET', `/v1/messages/conversations/${SOME_ID}/search?q=a`, lena)).statusCode).toBe(404);

    // Удалённое у всех и скрытое у себя не находится; у собеседника скрытое у меня остаётся
    await ok('DELETE', `/v1/messages/messages/${ids[1]}`, oleg, { forAll: true });
    await ok('DELETE', `/v1/messages/messages/${ids[3]}`, lena, { forAll: false });
    expect((await search(lena, 'экзам')).json().matches.map((match: { messageId: string }) => match.messageId)).toEqual([ids[0]]);
    expect((await search(oleg, 'экзам')).json().total).toBe(2);

    // «Догрузить до сообщения»: все сообщения старше курсора вплоть до найденного, без дыр
    const latest = await ok('GET', `/v1/messages/conversations/${conversationId}/messages`, lena);
    expect(latest.messages.map((message: { messageId: string }) => message.messageId)).toContain(ids[0]);
    const until = await ok('GET', `/v1/messages/conversations/${conversationId}/messages?until=${ids[0]}`, lena);
    expect(until.messages[0].messageId).toBe(ids[0]);
    expect(until.messages.at(-1).text).toBe(null);
    expect(until.nextCursor).toEqual(expect.any(String));
    expect((await call('GET', `/v1/messages/conversations/${conversationId}/messages?until=${ids[1]}`, lena)).statusCode).toBe(404);
    expect((await call('GET', `/v1/messages/conversations/${conversationId}/messages?until=${ids[0]}`, vera)).statusCode).toBe(404);

    // После «Очистить историю» старое не находится
    await ok('POST', `/v1/messages/conversations/${conversationId}/clear`, lena);
    expect((await search(lena, 'экзам')).json().total).toBe(0);
    expect((await search(oleg, 'экзам')).json().total).toBe(2);
  });

  it('лимит частоты поиска по переписке', async () => {
    const limited = await createTestContext({ ACTION_LIMITS: 'true' });
    try {
      const token = await limited.registerAs('student', 'p1@example.com');
      await limited.app.inject({ method: 'PUT', url: '/v1/profile', headers: limited.authed(token), payload: { displayName: 'Первый' } });
      const other = await limited.registerAs('student', 'p2@example.com');
      const peer = (await limited.app.inject({ method: 'PUT', url: '/v1/profile', headers: limited.authed(other), payload: { displayName: 'Второй' } })).json().profile.profileId;
      const conversationId = (await limited.app.inject({ method: 'POST', url: '/v1/messages/conversations', headers: limited.authed(token), payload: { profileId: peer } })).json().conversationId;
      const codes: number[] = [];
      for (let i = 0; i < 31; i += 1) codes.push((await limited.app.inject({ method: 'GET', url: `/v1/messages/conversations/${conversationId}/search?q=a${i}`, headers: limited.authed(token) })).statusCode);
      expect(codes.slice(0, 30).every((code) => code === 200)).toBe(true);
      expect(codes[30]).toBe(429);
      // Догрузка «до сообщения» (переход к найденному) — под тем же лимитом; обычная подгрузка — нет
      const list = (query: string) => limited.app.inject({ method: 'GET', url: `/v1/messages/conversations/${conversationId}/messages${query}`, headers: limited.authed(token) });
      expect((await list(`?until=${randomUUID()}`)).statusCode).toBe(429);
      expect((await list('')).statusCode).toBe(200);
    } finally {
      await limited.close();
    }
  });

  it('живое соединение: новое сообщение и «печатает…» приходят без перезагрузки', async () => {
    const conversationId = await open(anya, boris);
    const ws = await connect();
    const received: { type: string; message?: { text: string } }[] = [];
    ws.on('message', (raw) => received.push(JSON.parse(String(raw))));
    ws.send(JSON.stringify({ type: 'auth', token: boris.token }));
    await expect.poll(() => received.some((event) => event.type === 'ready')).toBe(true);

    await send(anya, conversationId, { text: 'живое' });
    await expect.poll(() => received.some((event) => event.type === 'message' && event.message?.text === 'живое')).toBe(true);

    const anyaWs = await connect();
    const anyaReceived: { type: string }[] = [];
    anyaWs.on('message', (raw) => anyaReceived.push(JSON.parse(String(raw))));
    anyaWs.send(JSON.stringify({ type: 'auth', token: anya.token }));
    await expect.poll(() => anyaReceived.some((event) => event.type === 'ready')).toBe(true);
    anyaWs.send(JSON.stringify({ type: 'typing', conversationId }));
    await expect.poll(() => received.some((event) => event.type === 'typing')).toBe(true);
    // «Выбирает GIF…» — тот же сигнал с пометкой; закрыл выбор — «перестал» приходит сразу, без паузы между сигналами
    const typingEvents = () => (received as { type: string; kind?: string; stop?: boolean }[]).filter((event) => event.type === 'typing');
    expect(serverEventSchema.parse(typingEvents()[0])).toMatchObject({ kind: 'text' });
    anyaWs.send(JSON.stringify({ type: 'typing', conversationId, kind: 'gif' }));
    await expect.poll(() => typingEvents().some((event) => event.kind === 'gif' && !event.stop)).toBe(true);
    anyaWs.send(JSON.stringify({ type: 'typing', conversationId, kind: 'gif', stop: true }));
    await expect.poll(() => typingEvents().some((event) => event.kind === 'gif' && event.stop === true)).toBe(true);

    // «Прочитано» приходит отправителю
    const last = received.findLast((event) => event.type === 'message') as { message: { messageId: string } } | undefined;
    await ok('POST', `/v1/messages/conversations/${conversationId}/read`, boris, { messageId: last!.message.messageId });
    await expect.poll(() => anyaReceived.some((event) => event.type === 'read')).toBe(true);
    ws.close();
    anyaWs.close();
  });

  it('гостю живое соединение закрывается, без входа — тоже', async () => {
    const ws = await connect();
    const closed = new Promise<number>((resolve) => ws.on('close', (code) => resolve(code)));
    ws.send(JSON.stringify({ type: 'auth', token: guest.token }));
    expect(await closed).toBe(4003);
    const stranger = await connect();
    const strangerClosed = new Promise<number>((resolve) => stranger.on('close', (code) => resolve(code)));
    stranger.send(JSON.stringify({ type: 'auth', token: 'не-токен' }));
    expect(await strangerClosed).toBe(4001);
  });

  it('удаление аккаунта уносит его переписки', async () => {
    const gone = await member('student', 'gone@example.com', 'Уходящий');
    const conversationId = await open(gone, anya);
    await send(gone, conversationId, { text: 'пока' });
    expect((await t.deleteAccountOf(gone.token)).statusCode).toBe(200);
    expect(await t.db.select().from(dmConversations).where(eq(dmConversations.id, conversationId))).toEqual([]);
  });
});
