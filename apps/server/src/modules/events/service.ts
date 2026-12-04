import {
  EVENT_AVATARS_MAX,
  createEventRequestSchema,
  mediaPath,
  type EventItem,
  type EventsQuery,
  type Role,
  type UpdateEventRequest,
} from '@app/shared';
import { z } from 'zod';
import { and, count, desc, eq, gte, ilike, inArray, or, sql } from 'drizzle-orm';
import { notBlockedWith } from '../../core/blocks/service';
import { ApiError } from '../../core/errors';
import type { Db } from '../../db/client';
import { accounts, eventAttendees, events, profiles } from '../../db/schema';

type EventRow = typeof events.$inferSelect;

const notFound = () => new ApiError(404, 'not_found', 'Такого события нет', 'events.notFound');

// Событие ещё показываем, пока с начала не прошло это время (оно может идти прямо сейчас)
const KEEP_AFTER_START_MS = 3 * 3_600_000;

// Собирает события для ответа: число идущих, несколько аватарок и «иду ли я». createdBy наружу не отдаётся
async function toItems(db: Db, rows: EventRow[], meProfileId: string | null): Promise<EventItem[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((row) => row.id);
  const counts = await db
    .select({ eventId: eventAttendees.eventId, total: count() })
    .from(eventAttendees)
    .where(inArray(eventAttendees.eventId, ids))
    .groupBy(eventAttendees.eventId);
  const people = await db
    .select({
      eventId: eventAttendees.eventId,
      profileId: profiles.id,
      displayName: profiles.displayName,
      avatarMediaId: profiles.avatarMediaId,
      role: accounts.role,
    })
    .from(eventAttendees)
    .innerJoin(profiles, eq(profiles.id, eventAttendees.profileId))
    .innerJoin(accounts, eq(accounts.id, profiles.accountId))
    // Людей, с которыми у смотрящего блокировка, среди аватарок «Идут» не показываем (общее число идущих не меняем)
    .where(and(inArray(eventAttendees.eventId, ids), notBlockedWith(eventAttendees.profileId, meProfileId)))
    .orderBy(desc(eventAttendees.createdAt));

  const totals = new Map(counts.map((item) => [item.eventId, Number(item.total)]));
  const shown = new Map<string, EventItem['attendees']>();
  const mine = new Set<string>();
  for (const person of people) {
    if (person.profileId === meProfileId) mine.add(person.eventId);
    const list = shown.get(person.eventId) ?? [];
    if (list.length < EVENT_AVATARS_MAX) {
      list.push({
        profileId: person.profileId,
        displayName: person.displayName,
        avatarUrl: person.avatarMediaId ? mediaPath(person.avatarMediaId) : null,
        role: person.role as Role,
      });
      shown.set(person.eventId, list);
    }
  }

  return rows.map((row) => ({
    eventId: row.id,
    title: row.title,
    category: row.category,
    coverUrl: row.coverUrl,
    startsAt: row.startsAt.toISOString(),
    place: row.place,
    description: row.description,
    organizer: row.organizer,
    attendeeCount: totals.get(row.id) ?? 0,
    attendees: shown.get(row.id) ?? [],
    goingByMe: mine.has(row.id),
  }));
}

// Список: ещё не закончившиеся события по возрастанию времени; фильтр по категории и поиск по названию, месту, описанию, организатору
export async function listEvents(db: Db, meProfileId: string | null, query: EventsQuery, now: Date): Promise<EventItem[]> {
  const conditions = [gte(events.startsAt, new Date(now.getTime() - KEEP_AFTER_START_MS))];
  if (query.category) conditions.push(eq(events.category, query.category));
  const words = (query.q ?? '').split(/\s+/).filter(Boolean);
  for (const word of words) {
    // Спецсимволы шаблона LIKE в слове экранируем, чтобы «%» искал именно «%»
    const pattern = `%${word.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
    conditions.push(or(ilike(events.title, pattern), ilike(events.place, pattern), ilike(events.description, pattern), ilike(events.organizer, pattern))!);
  }
  const rows = await db
    .select()
    .from(events)
    .where(and(...conditions))
    .orderBy(events.startsAt);
  return toItems(db, rows, meProfileId);
}

export async function getEvent(db: Db, meProfileId: string | null, eventId: string): Promise<EventItem> {
  const [row] = await db.select().from(events).where(eq(events.id, eventId));
  if (!row) throw notFound();
  return (await toItems(db, [row], meProfileId))[0]!;
}

// «Пойду» / отмена: повторное «Пойду» ничего не ломает (запись одна на человека)
export async function setAttending(db: Db, profileId: string, eventId: string, going: boolean, now: Date): Promise<EventItem> {
  const [row] = await db.select().from(events).where(eq(events.id, eventId));
  if (!row) throw notFound();
  if (going) {
    await db.insert(eventAttendees).values({ eventId, profileId, createdAt: now }).onConflictDoNothing();
  } else {
    await db.delete(eventAttendees).where(and(eq(eventAttendees.eventId, eventId), eq(eventAttendees.profileId, profileId)));
  }
  return getEvent(db, profileId, eventId);
}

// Дальше — только для админа (роль проверяет адрес, до сюда доходит уже проверенный)
export async function createEvent(db: Db, adminAccountId: string, input: z.output<typeof createEventRequestSchema>, now: Date): Promise<EventItem> {
  const [row] = await db
    .insert(events)
    .values({ ...input, startsAt: new Date(input.startsAt), createdBy: adminAccountId, createdAt: now })
    .returning();
  return (await toItems(db, [row!], null))[0]!;
}

export async function updateEvent(db: Db, eventId: string, input: UpdateEventRequest): Promise<EventItem> {
  const [existing] = await db.select().from(events).where(eq(events.id, eventId));
  if (!existing) throw notFound();
  const { startsAt, ...rest } = input;
  const changes = { ...rest, ...(startsAt === undefined ? {} : { startsAt: new Date(startsAt) }) };
  if (Object.keys(changes).length > 0) await db.update(events).set(changes).where(eq(events.id, eventId));
  return getEvent(db, null, eventId);
}

export async function deleteEvent(db: Db, eventId: string): Promise<void> {
  const removed = await db.delete(events).where(eq(events.id, eventId)).returning({ id: events.id });
  if (removed.length === 0) throw notFound();
}

const DAY = 86_400_000;
const hourAt = (now: Date, days: number, hour: number, minute = 0) => {
  const date = new Date(now.getTime() + days * DAY);
  date.setHours(hour, minute, 0, 0);
  return date;
};

// Для разработки: если афиша пуста, добавляем несколько тестовых событий на разные дни и категории
export async function seedDevEvents(db: Db, now: Date): Promise<void> {
  const [any] = await db.select({ n: sql<number>`count(*)` }).from(events);
  if (Number(any?.n ?? 0) > 0) return;
  const rows: { title: string; category: EventRow['category']; startsAt: Date; place: string; organizer: string; description: string }[] = [
    { title: 'День открытых дверей факультета', category: 'study', startsAt: hourAt(now, 0, 17), place: 'Главный корпус, актовый зал', organizer: 'Деканат факультета', description: 'Знакомство с кафедрами и лабораториями, встречи с преподавателями и выпускниками. Для абитуриентов и всех, кому интересно, как устроена учёба. Вход свободный, приходите с друзьями.' },
    { title: 'Хакатон «Студенческий сервис»', category: 'career', startsAt: hourAt(now, 1, 10), place: 'Корпус ФКТиПМ, ауд. 133', organizer: 'Студенческий IT-клуб', description: 'Командный марафон на сутки: придумайте и соберите прототип сервиса для студентов. Менторы от компаний, призы и стажировки для победителей.' },
    { title: 'Открытая тренировка по волейболу', category: 'sport', startsAt: hourAt(now, 2, 19), place: 'Спорткомплекс университета', organizer: 'Спортивный клуб', description: 'Играем смешанными командами, мячи и форма на месте. Подходит любой уровень.' },
    { title: 'КВН: игра факультетов', category: 'culture', startsAt: hourAt(now, 4, 18), place: 'Актовый зал, корпус А', organizer: 'Студенческий совет', description: 'Первая игра сезона. Пять команд, жюри из выпускников и неожиданный гость.' },
    { title: 'Киноклуб: «Начало»', category: 'cinema', startsAt: hourAt(now, 6, 20), place: 'Библиотека, малый зал', organizer: 'Киноклуб университета', description: 'Показ и обсуждение фильма за чаем. Приносите свои вопросы и теории.' },
    { title: 'Вечер настольных игр', category: 'party', startsAt: hourAt(now, 10, 19), place: 'Общежитие №4, холл', organizer: 'Совет общежития', description: 'Приносите свои игры или берите наши. Чай и печенье за счёт совета.' },
  ];
  await db.insert(events).values(rows.map((row) => ({ ...row, coverUrl: null, createdBy: null, createdAt: now })));
}
