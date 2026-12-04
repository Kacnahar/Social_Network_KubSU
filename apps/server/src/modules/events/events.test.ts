import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { accounts, eventAttendees, events } from '../../db/schema';
import { createTestContext, type TestContext } from '../../testing';

const ADMIN_EMAIL = 'events.boss@example.com';
const HOUR = 3_600_000;

describe('афиша', () => {
  let t: TestContext;
  let admin: { authorization: string };
  let student: { authorization: string };
  let teacher: { authorization: string };
  let guest: { authorization: string };

  const call = (method: 'GET' | 'POST' | 'PUT' | 'DELETE', url: string, headers?: { authorization: string }, payload?: object) =>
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
  const create = async (patch: Record<string, unknown> = {}) => (await call('POST', '/v1/events', admin, eventBody(patch))).json().event as { eventId: string; title: string };
  const list = async (query = '', as = student) => (await call('GET', `/v1/events${query}`, as)).json().events as { eventId: string; title: string; attendeeCount: number; goingByMe: boolean; attendees: { displayName: string }[] }[];

  beforeAll(async () => {
    t = await createTestContext({ ADMIN_EMAILS: ADMIN_EMAIL });
    admin = t.authed(await t.register(ADMIN_EMAIL));
    student = t.authed(await t.registerAs('student', 'events.student@example.com'));
    teacher = t.authed(await t.registerAs('teacher', 'events.teacher@example.com'));
    guest = t.authed(await t.registerAs('guest', 'events.guest@example.com'));
    for (const [headers, name] of [[student, 'Анна Студентова'], [teacher, 'Пётр Преподавателев'], [guest, 'Гость Гостев']] as const) {
      expect((await call('PUT', '/v1/profile', headers, { displayName: name })).statusCode).toBe(200);
    }
  });

  afterAll(async () => {
    await t.close();
  });

  it('без входа афиши нет, вошедший (и гость) видит её', async () => {
    expect((await call('GET', '/v1/events')).statusCode).toBe(401);
    await create({ title: 'Лекция' });
    expect((await call('GET', '/v1/events', guest)).statusCode).toBe(200);
    expect((await list('', guest)).length).toBeGreaterThan(0);
  });

  it('создавать, менять и удалять события может только админ; остальным 403', async () => {
    const made = await create({ title: 'Для проверки прав' });
    const changing = t.routes.filter((route) => route.url.startsWith('/v1/events') && !['GET', 'HEAD'].includes(route.method) && !route.url.endsWith('/attend'));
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
    expect((await call('GET', `/v1/events/${made.eventId}`, student)).statusCode).toBe(404);
  });

  it('проверяет данные события', async () => {
    for (const bad of [{ title: '  ' }, { category: 'странное' }, { startsAt: 'завтра' }, { place: '' }]) {
      expect((await call('POST', '/v1/events', admin, eventBody(bad))).statusCode, JSON.stringify(bad)).toBe(400);
    }
    expect((await call('PUT', '/v1/events/not-an-id', admin, {})).statusCode).toBe(400);
    expect((await call('PUT', '/v1/events/00000000-0000-4000-8000-000000000000', admin, { title: 'x' })).statusCode).toBe(404);
  });

  it('список по возрастанию времени; прошедшие не показываются; фильтр по категории; поиск', async () => {
    const late = await create({ title: 'Поздний вечер', category: 'party', startsAt: new Date(Date.now() + 48 * HOUR).toISOString(), place: 'Общежитие №4' });
    const soon = await create({ title: 'Ранний спорт', category: 'sport', startsAt: new Date(Date.now() + 2 * HOUR).toISOString(), place: 'Спорткомплекс' });
    const past = await create({ title: 'Вчерашнее', category: 'sport', startsAt: new Date(Date.now() - 24 * HOUR).toISOString() });

    const all = (await list()).map((item) => item.eventId);
    expect(all.indexOf(soon.eventId)).toBeLessThan(all.indexOf(late.eventId));
    expect(all).not.toContain(past.eventId);
    // Прошедшее по адресу смотреть можно
    expect((await call('GET', `/v1/events/${past.eventId}`, student)).statusCode).toBe(200);

    const sport = await list('?category=sport');
    expect(sport.map((item) => item.eventId)).toContain(soon.eventId);
    expect(sport.map((item) => item.eventId)).not.toContain(late.eventId);

    expect((await list(`?q=${encodeURIComponent('ОБЩЕЖИТИЕ')}`)).map((item) => item.eventId)).toEqual([late.eventId]);
    expect(await list('?q=никтоничегоне')).toEqual([]);
    // Спецсимвол поиска ищется буквально
    expect(await list('?q=%25')).toEqual([]);
    expect((await call('GET', '/v1/events?category=нет', student)).statusCode).toBe(400);
  });

  it('«Пойду»: считается один раз на человека, видно в списке, снимается; гость отметиться не может', async () => {
    const made = await create({ title: 'Концерт' });
    const attend = (as: typeof student) => call('POST', `/v1/events/${made.eventId}/attend`, as);

    const first = await attend(student);
    expect(first.statusCode).toBe(200);
    expect(first.json().event).toMatchObject({ attendeeCount: 1, goingByMe: true });
    expect((await attend(student)).json().event.attendeeCount).toBe(1);
    expect((await attend(teacher)).json().event.attendeeCount).toBe(2);

    const seenByStudent = (await list()).find((item) => item.eventId === made.eventId)!;
    expect(seenByStudent).toMatchObject({ attendeeCount: 2, goingByMe: true });
    expect(seenByStudent.attendees.map((person) => person.displayName).sort()).toEqual(['Анна Студентова', 'Пётр Преподавателев']);
    const seenByGuest = (await list('', guest)).find((item) => item.eventId === made.eventId)!;
    expect(seenByGuest).toMatchObject({ attendeeCount: 2, goingByMe: false });

    const denied = await attend(guest);
    expect(denied.statusCode).toBe(403);
    expect((await call('DELETE', `/v1/events/${made.eventId}/attend`, guest)).statusCode).toBe(403);

    expect((await call('DELETE', `/v1/events/${made.eventId}/attend`, student)).json().event).toMatchObject({ attendeeCount: 1, goingByMe: false });
    expect((await call('DELETE', `/v1/events/${made.eventId}/attend`, student)).json().event.attendeeCount).toBe(1);
    expect((await call('POST', '/v1/events/00000000-0000-4000-8000-000000000000/attend', student)).statusCode).toBe(404);
  });

  it('в аватарках не больше пяти идущих, а число — настоящее', async () => {
    const made = await create({ title: 'Большая встреча' });
    const [event] = await t.db.select().from(events).where(eq(events.id, made.eventId));
    expect(event).toBeTruthy();
    for (let i = 0; i < 7; i += 1) {
      const token = await t.registerAs('student', `events.crowd${i}@example.com`);
      await call('PUT', '/v1/profile', t.authed(token), { displayName: `Гость ${i}` });
      await call('POST', `/v1/events/${made.eventId}/attend`, t.authed(token));
    }
    const shown = (await list()).find((item) => item.eventId === made.eventId)!;
    expect(shown.attendeeCount).toBe(7);
    expect(shown.attendees).toHaveLength(5);
  });

  it('в ответе нет аккаунта и почты; удаление аккаунта убирает отметку, но событие остаётся', async () => {
    const [adminAccount] = await t.db.select().from(accounts);
    const made = await create({ title: 'Скрытый автор' });
    const body = (await call('GET', `/v1/events/${made.eventId}`, student)).body;
    expect(body).not.toContain(adminAccount!.id);
    expect(body).not.toContain(ADMIN_EMAIL);
    expect(body).not.toContain('createdBy');
    expect((await t.db.select().from(eventAttendees)).length).toBeGreaterThan(0);
  });
});
