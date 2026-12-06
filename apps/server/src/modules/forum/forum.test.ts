import { forumLiveEventSchema, type ForumLiveEvent } from '@app/shared';
import sharp from 'sharp';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { forumMessageAttachments, forumTopics, mediaFiles } from '../../db/schema';
import { purgeExpiredForumTopics } from './service';
import { createTestContext, type TestContext } from '../../testing';

const DAY = 24 * 60 * 60 * 1000;
const photo = () => sharp({ create: { width: 40, height: 30, channels: 3, background: { r: 200, g: 10, b: 10 } } }).jpeg().toBuffer();
const pdf = () => Buffer.from('%PDF-1.4\n%тест\n1 0 obj <<>> endobj\ntrailer <<>>\n%%EOF', 'utf8');

type Headers = Record<string, string>;
type Person = { headers: Headers; profileId: string };

describe('форум: таймер, закрытие, вложения, живая тема', () => {
  let t: TestContext;
  let anna: Person; // подтверждённая студентка
  let boris: Person; // неподтверждённый студент
  let teacher: Person;
  let guest: Headers;

  const call = (method: 'GET' | 'POST' | 'PUT' | 'DELETE', url: string, headers?: Headers, payload?: object | Buffer) => t.app.inject({ method, url, headers, payload });
  const ok = async (method: 'GET' | 'POST' | 'PUT' | 'DELETE', url: string, headers: Headers, payload?: object) => {
    const response = await call(method, url, headers, payload);
    expect(response.statusCode, `${method} ${url} ${response.body}`).toBe(200);
    return response.json();
  };
  const person = async (role: 'student' | 'teacher', email: string, name: string): Promise<Person> => {
    const headers = t.authed(await t.registerAs(role, email));
    const saved = await ok('PUT', '/v1/profile', headers, { displayName: name });
    return { headers, profileId: saved.profile.profileId };
  };
  const uploadPhoto = async (as: Person) => (await ok('POST', '/v1/media?purpose=forum', { ...as.headers, 'content-type': 'image/jpeg' }, (await photo()) as unknown as object)).mediaId as string;
  const uploadFile = (as: Person, body: Buffer, type = 'application/pdf', name = 'Конспект.pdf') =>
    call('POST', '/v1/forum/files', { ...as.headers, 'content-type': 'application/octet-stream', 'x-file-type': type, 'x-file-name': encodeURIComponent(name) }, body);
  const newTopic = async (as: Person, patch: object = {}) => ok('POST', '/v1/forum/topics', as.headers, { category: 'study', title: 'Когда зачёт?', text: 'Подскажите', isQuestion: true, ...patch });

  let clock = Date.now();
  const at = (ms: number) => vi.setSystemTime((clock = ms));

  beforeAll(async () => {
    t = await createTestContext();
    anna = await person('student', 'forum.anna@example.com', 'Анна');
    teacher = await person('teacher', 'forum.teacher@example.com', 'Преподаватель');
    await t.verifyAll();
    boris = await person('student', 'forum.boris@example.com', 'Борис');
    guest = t.authed(await t.registerAs('guest', 'forum.guest@example.com'));
  });
  afterAll(async () => {
    vi.useRealTimers();
    await t.close();
  });
  beforeEach(async () => {
    clock += 61_000;
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(clock);
    await t.db.delete(forumTopics);
  });

  it('темы создают подтверждённый студент и преподаватель; неподтверждённый и гость — нет, но отвечать студенту можно', async () => {
    expect((await ok('GET', '/v1/forum/topics', anna.headers)).canCreateTopic).toBe(true);
    expect((await ok('GET', '/v1/forum/topics', teacher.headers)).canCreateTopic).toBe(true);
    expect((await ok('GET', '/v1/forum/topics', boris.headers)).canCreateTopic).toBe(false);
    expect((await ok('GET', '/v1/forum/topics', guest)).canCreateTopic).toBe(false);
    const topic = await newTopic(anna);
    await newTopic(teacher);
    expect((await call('POST', '/v1/forum/topics', boris.headers, { category: 'study', title: 'Моя тема' })).statusCode).toBe(403);
    expect((await call('POST', '/v1/forum/topics', guest, { category: 'study', title: 'Моя тема' })).statusCode).toBe(403);
    await ok('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris.headers, { text: 'Зачёт в пятницу' });
  });

  it('таймер: по умолчанию 7 дней, можно выбрать 1–30; «2 минуты» только при разработке', async () => {
    const topic = await newTopic(anna);
    expect(Date.parse(topic.closesAt) - clock).toBe(7 * DAY);
    expect(Date.parse(topic.deletesAt) - Date.parse(topic.closesAt)).toBe(3 * DAY);
    expect(topic.closed).toBe(false);
    expect(topic.canExtend).toBe(true);
    const short = await newTopic(anna, { lifetime: '1d' });
    expect(Date.parse(short.closesAt) - clock).toBe(DAY);
    expect((await call('POST', '/v1/forum/topics', anna.headers, { category: 'study', title: 'Т', lifetime: '2m' })).statusCode).toBe(400);
    expect((await call('POST', '/v1/forum/topics', anna.headers, { category: 'study', title: 'Т', lifetime: '5d' })).statusCode).toBe(400);
    expect((await ok('GET', `/v1/forum/topics/${topic.topicId}`, boris.headers)).topic.canExtend).toBe(false);
  });

  it('закрытая тема: читать можно, писать, лайкать и отмечать лучший ответ — нельзя; автор продлевает', async () => {
    const topic = await newTopic(anna, { lifetime: '1d' });
    const message = await ok('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris.headers, { text: 'Ответ' });
    at(clock + DAY + 1000);
    const thread = await ok('GET', `/v1/forum/topics/${topic.topicId}`, boris.headers);
    expect(thread.topic.closed).toBe(true);
    expect(thread.messages).toHaveLength(1);
    expect((await ok('GET', '/v1/forum/topics', boris.headers)).topics.map((item: { topicId: string }) => item.topicId)).toContain(topic.topicId);
    const closed = await call('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris.headers, { text: 'Ещё' });
    expect(closed.statusCode).toBe(409);
    expect(closed.json().error.code).toBe('forum_topic_closed');
    expect((await call('PUT', `/v1/forum/topics/${topic.topicId}/like`, boris.headers)).statusCode).toBe(409);
    expect((await call('PUT', `/v1/forum/messages/${message.messageId}/like`, anna.headers)).statusCode).toBe(409);
    expect((await call('PUT', `/v1/forum/topics/${topic.topicId}/best`, anna.headers, { messageId: message.messageId })).statusCode).toBe(409);
    // Удалить своё сообщение и тему в закрытой теме можно; продлить — только автор
    expect((await call('POST', `/v1/forum/topics/${topic.topicId}/extend`, boris.headers, { lifetime: '3d' })).statusCode).toBe(403);
    const extended = await ok('POST', `/v1/forum/topics/${topic.topicId}/extend`, anna.headers, { lifetime: '3d' });
    expect(extended.closed).toBe(false);
    expect(Date.parse(extended.closesAt) - clock).toBe(3 * DAY);
    await ok('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris.headers, { text: 'Снова открыто' });
    // Продлить можно не дальше 30 дней от сегодня
    const capped = await ok('POST', `/v1/forum/topics/${topic.topicId}/extend`, anna.headers, { lifetime: '30d' });
    expect(Date.parse(capped.closesAt) - clock).toBe(30 * DAY);
  });

  it('через 3 дня после закрытия тема пропадает, уборка удаляет её с сообщениями, файлами, лайками и из «Мне нравится»', async () => {
    const topic = await newTopic(anna, { lifetime: '1d', photoMediaIds: [await uploadPhoto(anna)] });
    const file = (await uploadFile(boris, pdf())).json();
    const message = await ok('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris.headers, { text: 'Вот конспект', attachments: [{ kind: 'file', id: file.fileId, name: 'Конспект.pdf' }] });
    await ok('PUT', `/v1/forum/topics/${topic.topicId}/like`, boris.headers);
    await ok('PUT', `/v1/forum/messages/${message.messageId}/like`, anna.headers);
    expect((await ok('GET', '/v1/me/likes', boris.headers)).items).toHaveLength(1);
    const filesBefore = t.media.files.size;

    // Срок вышел, уборка ещё не прошла — тема уже «не найдена»
    at(clock + 4 * DAY + 1000);
    expect((await call('GET', `/v1/forum/topics/${topic.topicId}`, anna.headers)).statusCode).toBe(404);
    expect((await ok('GET', '/v1/forum/topics', anna.headers)).topics).toHaveLength(0);

    expect(await purgeExpiredForumTopics({ db: t.db, media: t.media }, new Date())).toEqual([topic.topicId]);
    expect(await t.db.select().from(forumTopics)).toHaveLength(0);
    expect(await t.db.select().from(forumMessageAttachments)).toHaveLength(0);
    expect(t.media.files.size).toBe(filesBefore - 2);
    expect((await ok('GET', '/v1/me/likes', boris.headers)).items).toHaveLength(0);
    expect((await ok('GET', '/v1/me/likes', anna.headers)).items).toHaveLength(0);
  });

  it('вложения: фото и файлы до 4, текст можно не писать; чужое, лишнее и неподходящее не принимается', async () => {
    const topic = await newTopic(anna);
    const photoId = await uploadPhoto(boris);
    const file = (await uploadFile(boris, pdf(), 'application/pdf', 'отчёт.exe')).json();
    // Имя приводится к настоящему типу
    expect(file.name).toBe('отчёт.pdf');
    const message = await ok('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris.headers, {
      attachments: [
        { kind: 'photo', id: photoId },
        { kind: 'file', id: file.fileId, name: 'отчёт.exe' },
      ],
    });
    expect(message.text).toBe('');
    expect(message.attachments).toEqual([
      { kind: 'photo', url: `/v1/media/${photoId}`, width: expect.any(Number), height: expect.any(Number) },
      { kind: 'file', fileId: file.fileId, name: 'отчёт.pdf', size: pdf().length, mime: 'application/pdf' },
    ]);

    // Скачать может любой вошедший, кто видит тему; гость тоже читает
    const download = await call('GET', `/v1/forum/files/${file.fileId}`, guest);
    expect(download.statusCode).toBe(200);
    expect(download.headers['content-disposition']).toContain(encodeURIComponent('отчёт.pdf'));
    expect((await call('GET', `/v1/forum/files/${file.fileId}`)).statusCode).toBe(401);

    // Повторно, чужое, пусто, больше 4, неподходящий тип и размер
    const again = await call('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris.headers, { attachments: [{ kind: 'photo', id: photoId }] });
    expect(again.statusCode).toBe(400);
    const foreign = await call('POST', `/v1/forum/topics/${topic.topicId}/messages`, anna.headers, { attachments: [{ kind: 'photo', id: await uploadPhoto(boris) }] });
    expect(foreign.statusCode).toBe(400);
    expect((await call('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris.headers, { text: '   ' })).statusCode).toBe(400);
    const five = await Promise.all([1, 2, 3, 4, 5].map(() => uploadPhoto(boris)));
    expect((await call('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris.headers, { attachments: five.map((id) => ({ kind: 'photo', id })) })).statusCode).toBe(400);
    expect((await uploadFile(boris, Buffer.from('<html>'), 'text/html', 'a.html')).statusCode).toBe(415);
    expect((await uploadFile(boris, Buffer.from('не pdf'), 'application/pdf')).statusCode).toBe(415);
    expect((await uploadFile(boris, Buffer.concat([pdf(), Buffer.alloc(10 * 1024 * 1024)]))).statusCode).toBe(413);
    expect((await call('POST', '/v1/forum/files', { ...guest, 'content-type': 'application/octet-stream', 'x-file-type': 'application/pdf' }, pdf())).statusCode).toBe(403);

    // Удалённое сообщение уносит файлы с диска
    const before = t.media.files.size;
    await ok('DELETE', `/v1/forum/messages/${message.messageId}`, boris.headers);
    expect(t.media.files.size).toBe(before - 2);
    expect(await t.db.select().from(mediaFiles).where((await import('drizzle-orm')).eq(mediaFiles.id, file.fileId))).toHaveLength(0);
  });

  it('блокировка: файл сообщения того, кто заблокировал, не скачать', async () => {
    const topic = await newTopic(teacher);
    const file = (await uploadFile(boris, pdf())).json();
    await ok('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris.headers, { attachments: [{ kind: 'file', id: file.fileId, name: 'a.pdf' }] });
    await ok('POST', `/v1/users/${anna.profileId}/block`, boris.headers);
    expect((await call('GET', `/v1/forum/files/${file.fileId}`, anna.headers)).statusCode).toBe(404);
    await ok('DELETE', `/v1/users/${anna.profileId}/block`, boris.headers);
    expect((await call('GET', `/v1/forum/files/${file.fileId}`, anna.headers)).statusCode).toBe(200);
  });

  describe('живая тема', () => {
    let address = '';
    beforeAll(async () => {
      address = (await t.app.listen({ port: 0, host: '127.0.0.1' })).replace(/^http/, 'ws');
    });
    const listen = async (who: Headers, topicId: string) => {
      const socket = await new Promise<WebSocket>((resolve, reject) => {
        const opened = new WebSocket(`${address}/v1/forum/topics/${topicId}/live`);
        opened.addEventListener('open', () => resolve(opened));
        opened.addEventListener('error', () => reject(new Error('соединение не открылось')));
      });
      const events: ForumLiveEvent[] = [];
      let closedWith: number | null = null;
      socket.addEventListener('message', (message) => events.push(forumLiveEventSchema.parse(JSON.parse(String(message.data)))));
      socket.addEventListener('close', (event) => (closedWith = event.code));
      socket.send(JSON.stringify({ token: who.authorization!.slice('Bearer '.length) }));
      return { events, closedWith: () => closedWith, close: () => socket.close() };
    };

    it('новое и удалённое сообщение, лучший ответ и удаление темы приходят сразу; гость тоже слушает', async () => {
      vi.useRealTimers();
      const topic = await newTopic(anna);
      const reader = await listen(guest, topic.topicId);
      await vi.waitFor(() => expect(reader.events[0]).toEqual({ type: 'ready' }));
      const message = await ok('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris.headers, { text: 'Привет' });
      await vi.waitFor(() => expect(reader.events.at(-1)).toMatchObject({ type: 'message_added', message: { messageId: message.messageId, text: 'Привет', canDelete: false, likedByMe: false } }));
      await ok('PUT', `/v1/forum/topics/${topic.topicId}/best`, anna.headers, { messageId: message.messageId });
      await vi.waitFor(() => expect(reader.events.at(-1)).toEqual({ type: 'topic_changed' }));
      await ok('DELETE', `/v1/forum/messages/${message.messageId}`, boris.headers);
      await vi.waitFor(() => expect(reader.events.at(-1)).toEqual({ type: 'message_removed', messageId: message.messageId }));
      await ok('DELETE', `/v1/forum/topics/${topic.topicId}`, anna.headers);
      await vi.waitFor(() => expect(reader.events.at(-1)).toEqual({ type: 'topic_removed' }));
      await vi.waitFor(() => expect(reader.closedWith()).toBe(4404));
    });

    it('сообщение того, кто заблокировал, не приходит; неизвестная тема — 4404; обычный запрос — 400', async () => {
      vi.useRealTimers();
      const topic = await newTopic(teacher);
      await ok('POST', `/v1/users/${anna.profileId}/block`, boris.headers);
      const reader = await listen(anna.headers, topic.topicId);
      await vi.waitFor(() => expect(reader.events[0]).toEqual({ type: 'ready' }));
      await ok('POST', `/v1/forum/topics/${topic.topicId}/messages`, boris.headers, { text: 'Тайное' });
      const visible = await ok('POST', `/v1/forum/topics/${topic.topicId}/messages`, teacher.headers, { text: 'Всем' });
      await vi.waitFor(() => expect(reader.events.at(-1)).toMatchObject({ type: 'message_added', message: { messageId: visible.messageId } }));
      expect(reader.events.filter((event) => event.type === 'message_added')).toHaveLength(1);
      reader.close();
      await ok('DELETE', `/v1/users/${anna.profileId}/block`, boris.headers);

      const missing = await listen(anna.headers, crypto.randomUUID());
      await vi.waitFor(() => expect(missing.closedWith()).toBe(4404));
      expect((await call('GET', `/v1/forum/topics/${topic.topicId}/live`, anna.headers)).statusCode).toBe(400);
    });
  });
});
