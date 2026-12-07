import { notificationsPageSchema } from '@app/shared';
import { eq } from 'drizzle-orm';
import sharp from 'sharp';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { deleteAccount } from '../../core/account';
import { accounts, eventAttendees, eventReminders, events, mediaFiles, notifications, profiles, pushJobs } from '../../db/schema';
import { purgeUnusedMedia } from '../../maintenance';
import { createTestContext, type TestContext } from '../../testing';
import { sendDueReminders } from './service';

const ADMIN_EMAIL = 'events.boss@example.com';
const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const photo = () => sharp({ create: { width: 64, height: 48, channels: 3, background: { r: 200, g: 20, b: 30 } } }).jpeg().toBuffer();

type Headers = { authorization: string };
type Item = {
  eventId: string;
  title: string;
  startsAt: string;
  endsAt: string | null;
  coverUrl: string | null;
  attendeeCount: number;
  goingByMe: boolean;
  attendees: { displayName: string }[];
  myReminder: { preset: string; remindAt: string } | null;
};

describe('афиша', () => {
  let t: TestContext;
  let admin: Headers;
  let student: Headers;
  let teacher: Headers;
  let guest: Headers;

  const call = (method: 'GET' | 'POST' | 'PUT' | 'DELETE', url: string, headers?: Headers, payload?: object | Buffer) =>
    t.app.inject({ method, url, ...(headers ? { headers } : {}), ...(payload ? { payload } : {}) });

  const eventBody = (patch: Record<string, unknown> = {}) => ({
    title: 'Хакатон',
    category: 'career',
    startsAt: new Date(Date.now() + 5 * HOUR).toISOString(),
    place: 'Корпус ФКТиПМ',
    description: 'Марафон на сутки',
    organizer: 'IT-клуб',
    ...patch,
  });
  const create = async (patch: Record<string, unknown> = {}) => {
    const response = await call('POST', '/v1/events', admin, eventBody(patch));
    expect(response.statusCode, response.body).toBe(200);
    return response.json().event as Item;
  };
  // Прошедшее событие через адрес не создать — кладём прямо в базу
  const insertPast = async (title: string, startsAt: Date, endsAt: Date | null = null) => {
    const [row] = await t.db.insert(events).values({ title, category: 'sport', startsAt, endsAt, place: 'Стадион', description: '', organizer: '', createdBy: null, createdAt: new Date() }).returning();
    return row!.id;
  };
  const list = async (query = '', as = student) => (await call('GET', `/v1/events${query}`, as)).json().events as Item[];
  const getOne = async (eventId: string, as = student) => (await call('GET', `/v1/events/${eventId}`, as)).json().event as Item;
  const remind = (eventId: string, as: Headers, body: object) => call('PUT', `/v1/events/${eventId}/reminder`, as, body);
  const errorKey = (response: { json: () => { error: { key?: string } } }) => response.json().error.key;

  beforeAll(async () => {
    t = await createTestContext({ ADMIN_EMAILS: ADMIN_EMAIL });
    admin = t.authed(await t.register(ADMIN_EMAIL));
    student = t.authed(await t.registerAs('student', 'events.student@example.com'));
    teacher = t.authed(await t.registerAs('teacher', 'events.teacher@example.com'));
    guest = t.authed(await t.registerAs('guest', 'events.guest@example.com'));
    for (const [headers, name] of [[admin, 'Админ'], [student, 'Анна Студентова'], [teacher, 'Пётр Преподавателев'], [guest, 'Гость Гостев']] as const) {
      expect((await call('PUT', '/v1/profile', headers, { displayName: name })).statusCode).toBe(200);
    }
  });

  afterAll(async () => {
    vi.useRealTimers();
    await t.close();
  });

  // Каждый тест — на минуту позже: лимиты «N в минуту» не переходят из теста в тест
  let clock = Date.now();
  beforeEach(() => {
    clock += 61_000;
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(clock);
  });

  it('без входа афиши нет, вошедший (и гость) видит её', async () => {
    expect((await call('GET', '/v1/events')).statusCode).toBe(401);
    await create({ title: 'Лекция' });
    expect((await call('GET', '/v1/events', guest)).statusCode).toBe(200);
    expect((await list('', guest)).length).toBeGreaterThan(0);
  });

  it('создавать, менять и удалять события может только админ; остальным 403', async () => {
    const made = await create({ title: 'Для проверки прав' });
    const changing = t.routes.filter(
      (route) => route.url.startsWith('/v1/events') && !['GET', 'HEAD'].includes(route.method) && !route.url.endsWith('/attend') && !route.url.endsWith('/reminder'),
    );
    expect(changing.length).toBeGreaterThanOrEqual(3);
    for (const as of [student, teacher, guest]) {
      for (const route of changing) {
        const url = route.url.replace(':eventId', made.eventId);
        const response = await call(route.method as 'POST', url, as, route.method === 'DELETE' ? undefined : eventBody());
        expect(response.statusCode, `${route.method} ${route.url}`).toBe(403);
        expect(response.json().error.code).toBe('forbidden');
      }
    }
    expect((await list()).some((item) => item.eventId === made.eventId)).toBe(true);
    expect((await call('PUT', `/v1/events/${made.eventId}`, admin, { title: 'Новое название', place: 'Актовый зал' })).json().event).toMatchObject({ title: 'Новое название', place: 'Актовый зал', category: 'career' });
    expect((await call('DELETE', `/v1/events/${made.eventId}`, admin)).statusCode).toBe(200);
    const gone = await call('GET', `/v1/events/${made.eventId}`, student);
    expect(gone.statusCode).toBe(404);
    expect(gone.json().error).toMatchObject({ key: 'events.notFound', message: 'Событие не найдено' });
  });

  it('гость не может ни «Пойду», ни «Напомнить»: на каждый такой адрес 403', async () => {
    const made = await create({ title: 'Для гостя' });
    const personal = t.routes.filter((route) => route.url.endsWith('/attend') || route.url.endsWith('/reminder'));
    expect(personal.length).toBe(4);
    for (const route of personal) {
      const response = await call(route.method as 'POST', route.url.replace(':eventId', made.eventId), guest, route.method === 'PUT' ? { preset: '30m' } : undefined);
      expect(response.statusCode, `${route.method} ${route.url}`).toBe(403);
    }
  });

  it('проверяет данные и даты события', async () => {
    for (const bad of [{ title: '  ' }, { category: 'странное' }, { startsAt: 'завтра' }, { place: '' }, { endsAt: 'потом' }, { coverMediaId: 'не-id' }]) {
      expect((await call('POST', '/v1/events', admin, eventBody(bad))).statusCode, JSON.stringify(bad)).toBe(400);
    }
    const start = Date.now() + 5 * HOUR;
    const cases: [Record<string, unknown>, string][] = [
      [{ startsAt: new Date(start).toISOString(), endsAt: new Date(start - HOUR).toISOString() }, 'events.endBeforeStart'],
      [{ startsAt: new Date(start).toISOString(), endsAt: new Date(start).toISOString() }, 'events.endBeforeStart'],
      [{ startsAt: new Date(start).toISOString(), endsAt: new Date(start + 15 * DAY).toISOString() }, 'events.tooLong'],
      [{ startsAt: new Date(Date.now() + 400 * DAY).toISOString() }, 'events.tooFar'],
      [{ startsAt: new Date(Date.now() - 5 * HOUR).toISOString() }, 'events.alreadyOver'],
      [{ startsAt: new Date(Date.now() - 2 * HOUR).toISOString(), endsAt: new Date(Date.now() - MINUTE).toISOString() }, 'events.alreadyOver'],
    ];
    for (const [patch, key] of cases) {
      const response = await call('POST', '/v1/events', admin, eventBody(patch));
      expect(response.statusCode, JSON.stringify(patch)).toBe(400);
      expect(errorKey(response)).toBe(key);
    }
    // Изменение тоже проверяет даты (с учётом уже сохранённых)
    const made = await create({ title: 'Концерт с концом', endsAt: new Date(start + 2 * HOUR).toISOString() });
    expect(made.endsAt).toBe(new Date(start + 2 * HOUR).toISOString());
    const badMove = await call('PUT', `/v1/events/${made.eventId}`, admin, { startsAt: new Date(start + 3 * HOUR).toISOString() });
    expect(errorKey(badMove)).toBe('events.endBeforeStart');
    expect((await call('PUT', `/v1/events/${made.eventId}`, admin, { endsAt: null })).json().event.endsAt).toBeNull();

    expect((await call('PUT', '/v1/events/not-an-id', admin, {})).statusCode).toBe(400);
    expect((await call('PUT', '/v1/events/00000000-0000-4000-8000-000000000000', admin, { title: 'x' })).statusCode).toBe(404);
  });

  it('список по возрастанию времени; закончившиеся не показываются; фильтр по категории; поиск', async () => {
    const late = await create({ title: 'Поздний вечер', category: 'party', startsAt: new Date(Date.now() + 48 * HOUR).toISOString(), place: 'Общежитие №4' });
    const soon = await create({ title: 'Ранний спорт', category: 'sport', startsAt: new Date(Date.now() + 2 * HOUR).toISOString(), place: 'Спорткомплекс' });
    const going = await create({ title: 'Идёт сейчас', category: 'sport', startsAt: new Date(Date.now() - HOUR).toISOString(), endsAt: new Date(Date.now() + HOUR).toISOString() });
    const past = await insertPast('Вчерашнее', new Date(Date.now() - DAY));
    // Конец указан и прошёл, хотя с начала меньше трёх часов — уже не показываем
    const endedEarly = await insertPast('Короткое', new Date(Date.now() - HOUR), new Date(Date.now() - 10 * MINUTE));
    // Без конца — показываем ещё 3 часа после начала
    const noEnd = await insertPast('Без конца', new Date(Date.now() - 2 * HOUR));

    const all = (await list()).map((item) => item.eventId);
    expect(all.indexOf(soon.eventId)).toBeLessThan(all.indexOf(late.eventId));
    expect(all).toContain(going.eventId);
    expect(all).toContain(noEnd);
    expect(all).not.toContain(past);
    expect(all).not.toContain(endedEarly);
    // Прошедшее по адресу смотреть можно
    expect((await call('GET', `/v1/events/${past}`, student)).statusCode).toBe(200);

    const sport = await list('?category=sport');
    expect(sport.map((item) => item.eventId)).toContain(soon.eventId);
    expect(sport.map((item) => item.eventId)).not.toContain(late.eventId);

    expect((await list(`?q=${encodeURIComponent('ОБЩЕЖИТИЕ')}`)).map((item) => item.eventId)).toEqual([late.eventId]);
    expect(await list('?q=никтоничегоне')).toEqual([]);
    // Спецсимвол поиска ищется буквально
    expect(await list('?q=%25')).toEqual([]);
    expect((await call('GET', '/v1/events?category=нет', student)).statusCode).toBe(400);
  });

  it('«Пойду»: считается один раз на человека, видно в списке, снимается; на прошедшее отметиться нельзя', async () => {
    const made = await create({ title: 'Концерт' });
    const attend = (as: Headers, eventId = made.eventId) => call('POST', `/v1/events/${eventId}/attend`, as);

    const first = await attend(student);
    expect(first.statusCode).toBe(200);
    expect(first.json().event).toMatchObject({ attendeeCount: 1, goingByMe: true });
    expect((await attend(student)).json().event.attendeeCount).toBe(1);
    expect((await attend(teacher)).json().event.attendeeCount).toBe(2);

    const seenByStudent = (await list()).find((item) => item.eventId === made.eventId)!;
    expect(seenByStudent).toMatchObject({ attendeeCount: 2, goingByMe: true });
    expect(seenByStudent.attendees.map((person) => person.displayName).sort()).toEqual(['Анна Студентова', 'Пётр Преподавателев']);
    const seenByGuest = (await list('', guest)).find((item) => item.eventId === made.eventId)!;
    expect(seenByGuest).toMatchObject({ attendeeCount: 2, goingByMe: false, myReminder: null });

    expect((await call('DELETE', `/v1/events/${made.eventId}/attend`, student)).json().event).toMatchObject({ attendeeCount: 1, goingByMe: false });
    expect((await call('DELETE', `/v1/events/${made.eventId}/attend`, student)).json().event.attendeeCount).toBe(1);
    expect((await call('POST', '/v1/events/00000000-0000-4000-8000-000000000000/attend', student)).statusCode).toBe(404);

    const past = await insertPast('Прошлый матч', new Date(Date.now() - DAY));
    const late = await attend(student, past);
    expect(late.statusCode).toBe(409);
    expect(late.json().error).toMatchObject({ code: 'event_ended', key: 'events.ended' });
  });

  it('в аватарках не больше пяти идущих, а число — настоящее', async () => {
    const made = await create({ title: 'Большая встреча' });
    for (let i = 0; i < 7; i += 1) {
      const token = await t.registerAs('student', `events.crowd${i}@example.com`);
      await call('PUT', '/v1/profile', t.authed(token), { displayName: `Гость ${i}` });
      await call('POST', `/v1/events/${made.eventId}/attend`, t.authed(token));
    }
    const shown = (await list()).find((item) => item.eventId === made.eventId)!;
    expect(shown.attendeeCount).toBe(7);
    expect(shown.attendees).toHaveLength(5);
  });

  it('«Напомнить»: 30 минут / 2 часа / 1 день / своё время; поменять и отменить; прошедшее время — ошибка', async () => {
    const start = Date.now() + 5 * HOUR;
    const made = await create({ title: 'Лекция с напоминанием', startsAt: new Date(start).toISOString() });

    const set = await remind(made.eventId, student, { preset: '2h' });
    expect(set.statusCode, set.body).toBe(200);
    expect(set.json().event.myReminder).toEqual({ preset: '2h', remindAt: new Date(start - 2 * HOUR).toISOString() });
    // Чужое напоминание не видно
    expect((await getOne(made.eventId, teacher)).myReminder).toBeNull();

    expect((await remind(made.eventId, student, { preset: '30m' })).json().event.myReminder).toEqual({ preset: '30m', remindAt: new Date(start - 30 * MINUTE).toISOString() });
    const custom = new Date(start - 3 * HOUR).toISOString();
    expect((await remind(made.eventId, student, { preset: 'custom', remindAt: custom })).json().event.myReminder).toEqual({ preset: 'custom', remindAt: custom });
    expect(await t.db.select().from(eventReminders).where(eq(eventReminders.eventId, made.eventId))).toHaveLength(1);

    // За день до события, которое через 5 часов, — уже прошло
    const dayBefore = await remind(made.eventId, student, { preset: '1d' });
    expect(dayBefore.statusCode).toBe(400);
    expect(dayBefore.json().error).toMatchObject({ key: 'events.reminderPast', message: 'Это время уже прошло' });
    expect(errorKey(await remind(made.eventId, student, { preset: 'custom', remindAt: new Date(Date.now() - MINUTE).toISOString() }))).toBe('events.reminderPast');
    expect(errorKey(await remind(made.eventId, student, { preset: 'custom', remindAt: new Date(start + MINUTE).toISOString() }))).toBe('events.reminderAfterStart');
    for (const bad of [{ preset: 'custom' }, { preset: '5m' }, {}, { preset: 'custom', remindAt: 'вечером' }]) {
      expect((await remind(made.eventId, student, bad)).statusCode, JSON.stringify(bad)).toBe(400);
    }
    // После ошибки осталось прежнее напоминание
    expect((await getOne(made.eventId)).myReminder?.preset).toBe('custom');

    const removed = await call('DELETE', `/v1/events/${made.eventId}/reminder`, student);
    expect(removed.json().event.myReminder).toBeNull();
    expect((await call('DELETE', `/v1/events/${made.eventId}/reminder`, student)).statusCode).toBe(200);
    expect((await remind('00000000-0000-4000-8000-000000000000', student, { preset: '30m' })).statusCode).toBe(404);

    // Событие уже началось — напоминать поздно
    const now = await create({ title: 'Уже идёт', startsAt: new Date(Date.now() - MINUTE).toISOString() });
    const started = await remind(now.eventId, student, { preset: '30m' });
    expect(started.statusCode).toBe(409);
    expect(errorKey(started)).toBe('events.started');
  });

  it('наступившее напоминание приходит уведомлением один раз, в списке и push', async () => {
    await t.db.delete(notifications);
    await t.db.delete(pushJobs);
    const start = Date.now() + 5 * HOUR;
    const made = await create({ title: 'Киноклуб', startsAt: new Date(start).toISOString() });
    await remind(made.eventId, student, { preset: '30m' });
    await remind(made.eventId, teacher, { preset: '2h' });

    // Ещё рано
    expect(await sendDueReminders(t.db, new Date(start - 3 * HOUR))).toBe(0);
    // Время преподавателя наступило, студента — нет
    expect(await sendDueReminders(t.db, new Date(start - 2 * HOUR + MINUTE))).toBe(1);
    expect(await sendDueReminders(t.db, new Date(start - 25 * MINUTE))).toBe(1);
    expect(await sendDueReminders(t.db, new Date(start - 20 * MINUTE))).toBe(0);

    const inbox = notificationsPageSchema.parse((await call('GET', '/v1/notifications', student)).json()).notifications;
    const reminder = inbox.find((item) => item.type === 'event_reminder');
    expect(reminder).toMatchObject({ targetId: made.eventId, actor: null, preview: 'Киноклуб', read: false });
    // Отправленное напоминание больше не показывается как «поставлено»
    expect((await getOne(made.eventId)).myReminder).toBeNull();

    const jobs = await t.db.select().from(pushJobs);
    expect(jobs).toHaveLength(2);
    for (const job of jobs) {
      expect(job.payload).toMatchObject({ title: 'Афиша', body: 'Скоро: «Киноклуб»', nativeBody: 'Скоро событие', url: `/catalog/events?eventId=${made.eventId}` });
    }
  });

  it('выключенный тип напоминаний не создаёт уведомления; закончившимся событиям не напоминаем', async () => {
    await t.db.delete(notifications);
    const start = Date.now() + 5 * HOUR;
    const made = await create({ title: 'Без уведомлений', startsAt: new Date(start).toISOString() });
    await call('PUT', '/v1/notifications/settings', student, { types: { event_reminder: false } });
    await remind(made.eventId, student, { preset: '30m' });
    expect(await sendDueReminders(t.db, new Date(start - 10 * MINUTE))).toBe(1);
    expect(await t.db.select().from(notifications)).toHaveLength(0);
    await call('PUT', '/v1/notifications/settings', student, { types: { event_reminder: true } });

    const old = await create({ title: 'Давно прошло', startsAt: new Date(start).toISOString() });
    await remind(old.eventId, teacher, { preset: '30m' });
    expect(await sendDueReminders(t.db, new Date(start + DAY))).toBe(0);
  });

  it('перенос события сдвигает напоминания «за N», а своё время не трогает; удаление убирает всё', async () => {
    const start = Date.now() + 5 * HOUR;
    const made = await create({ title: 'Переносимое', startsAt: new Date(start).toISOString() });
    await remind(made.eventId, student, { preset: '2h' });
    const custom = new Date(start - 4 * HOUR).toISOString();
    await remind(made.eventId, teacher, { preset: 'custom', remindAt: custom });

    const moved = start + 10 * HOUR;
    expect((await call('PUT', `/v1/events/${made.eventId}`, admin, { startsAt: new Date(moved).toISOString() })).statusCode).toBe(200);
    expect((await getOne(made.eventId, student)).myReminder).toEqual({ preset: '2h', remindAt: new Date(moved - 2 * HOUR).toISOString() });
    expect((await getOne(made.eventId, teacher)).myReminder).toEqual({ preset: 'custom', remindAt: custom });

    // Уже отправленное напоминание после переноса снова ждёт отправки
    await sendDueReminders(t.db, new Date(moved - HOUR));
    expect((await getOne(made.eventId, student)).myReminder).toBeNull();
    await call('PUT', `/v1/events/${made.eventId}`, admin, { startsAt: new Date(moved + DAY).toISOString() });
    expect((await getOne(made.eventId, student)).myReminder?.remindAt).toBe(new Date(moved + DAY - 2 * HOUR).toISOString());

    // Перенесли раньше своего времени — напомним в момент начала
    await remind(made.eventId, teacher, { preset: 'custom', remindAt: new Date(moved + DAY - 3 * HOUR).toISOString() });
    const earlier = start + HOUR;
    await call('PUT', `/v1/events/${made.eventId}`, admin, { startsAt: new Date(earlier).toISOString() });
    expect((await getOne(made.eventId, teacher)).myReminder).toEqual({ preset: 'custom', remindAt: new Date(earlier).toISOString() });

    await call('POST', `/v1/events/${made.eventId}/attend`, student);
    expect((await t.db.select().from(notifications).where(eq(notifications.targetId, made.eventId))).length).toBeGreaterThan(0);
    expect((await call('DELETE', `/v1/events/${made.eventId}`, admin)).statusCode).toBe(200);
    expect(await t.db.select().from(eventReminders).where(eq(eventReminders.eventId, made.eventId))).toEqual([]);
    expect(await t.db.select().from(eventAttendees).where(eq(eventAttendees.eventId, made.eventId))).toEqual([]);
    expect(await t.db.select().from(notifications).where(eq(notifications.targetId, made.eventId))).toEqual([]);
  });

  it('обложка — настоящее фото, загруженное для Афиши; фоновая уборка его не удаляет', async () => {
    const upload = async (purpose: string, as: Headers = admin) => {
      const response = await call('POST', `/v1/media?purpose=${purpose}`, { ...as, 'content-type': 'image/jpeg' } as Headers, await photo());
      expect(response.statusCode, response.body).toBe(200);
      return response.json().mediaId as string;
    };
    const cover = await upload('event');
    const made = await create({ title: 'С обложкой', coverMediaId: cover });
    expect(made.coverUrl).toBe(`/v1/media/${cover}`);
    expect((await call('GET', made.coverUrl!, student)).statusCode).toBe(200);

    const notEvent = await upload('post');
    // Фото «для Афиши», загруженное не этим админом (например, студентом), обложкой не станет
    const foreign = await upload('event', student);
    for (const coverMediaId of [notEvent, foreign, '00000000-0000-4000-8000-000000000000']) {
      const response = await call('POST', '/v1/events', admin, eventBody({ coverMediaId }));
      expect(response.statusCode).toBe(400);
      expect(errorKey(response)).toBe('media.uploadedNotFound');
    }

    await purgeUnusedMedia({ db: t.db, media: t.media }, new Date(Date.now() + 2 * DAY));
    expect(await t.db.select().from(mediaFiles).where(eq(mediaFiles.id, cover))).toHaveLength(1);
    // Обложку сняли — фото станет ненужным и уйдёт при уборке
    expect((await call('PUT', `/v1/events/${made.eventId}`, admin, { coverMediaId: null })).json().event.coverUrl).toBeNull();
    await purgeUnusedMedia({ db: t.db, media: t.media }, new Date(Date.now() + 2 * DAY));
    expect(await t.db.select().from(mediaFiles).where(eq(mediaFiles.id, cover))).toHaveLength(0);
  });

  it('в ответе нет аккаунта и почты; удаление аккаунта убирает отметку и напоминание, но событие остаётся', async () => {
    const [adminAccount] = await t.db.select().from(accounts);
    const made = await create({ title: 'Скрытый автор' });
    const body = (await call('GET', `/v1/events/${made.eventId}`, student)).body;
    expect(body).not.toContain(adminAccount!.id);
    expect(body).not.toContain(ADMIN_EMAIL);
    expect(body).not.toContain('createdBy');

    const leaver = t.authed(await t.registerAs('student', 'events.leaver@example.com'));
    await call('PUT', '/v1/profile', leaver, { displayName: 'Уходящий' });
    await call('POST', `/v1/events/${made.eventId}/attend`, leaver);
    await remind(made.eventId, leaver, { preset: '30m' });
    expect((await getOne(made.eventId)).attendeeCount).toBe(1);
    const [gone] = await t.db.select({ accountId: profiles.accountId }).from(profiles).where(eq(profiles.displayName, 'Уходящий'));
    await deleteAccount({ db: t.db, media: t.media }, gone!.accountId);
    expect((await getOne(made.eventId)).attendeeCount).toBe(0);
    expect(await t.db.select().from(eventReminders).where(eq(eventReminders.eventId, made.eventId))).toEqual([]);
  });

  it('не больше 30 нажатий «Пойду» и «Напомнить» в минуту', async () => {
    const made = await create({ title: 'Для лимита' });
    const busy = t.authed(await t.registerAs('student', 'events.busy@example.com'));
    await call('PUT', '/v1/profile', busy, { displayName: 'Торопыга' });
    for (let i = 0; i < 30; i += 1) {
      const response = await call(i % 2 === 0 ? 'POST' : 'DELETE', `/v1/events/${made.eventId}/attend`, busy);
      expect(response.statusCode).toBe(200);
    }
    const blocked = await remind(made.eventId, busy, { preset: '30m' });
    expect(blocked.statusCode).toBe(429);
  });
});
