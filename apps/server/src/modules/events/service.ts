import {
  EVENT_AVATARS_MAX,
  EVENT_DEFAULT_DURATION_MS,
  EVENT_MAX_AHEAD_MS,
  EVENT_MAX_DURATION_MS,
  EVENT_REMINDER_OFFSET_MS,
  createEventRequestSchema,
  eventEndsAt,
  mediaPath,
  reminderTime,
  updateEventRequestSchema,
  type EventItem,
  type EventsQuery,
  type Role,
  type SetEventReminderRequest,
} from '@app/shared';
import { z } from 'zod';
import { and, count, desc, eq, gt, ilike, inArray, isNull, lte, or, sql } from 'drizzle-orm';
import { notBlockedWith } from '../../core/blocks/service';
import { ApiError } from '../../core/errors';
import { findOwnMedia } from '../../core/media/service';
import { notify, removeNotificationsFor } from '../../core/notifications/service';
import type { Db } from '../../db/client';
import { accounts, eventAttendees, eventReminders, events, profiles } from '../../db/schema';

type EventRow = typeof events.$inferSelect;

export const eventNotFound = () => new ApiError(404, 'not_found', 'Событие не найдено', 'events.notFound');
const eventEnded = () => new ApiError(409, 'event_ended', 'Событие уже прошло', 'events.ended');
const eventStarted = () => new ApiError(409, 'event_ended', 'Событие уже началось — напоминать поздно', 'events.started');
const reminderPast = () => new ApiError(400, 'validation_error', 'Это время уже прошло', 'events.reminderPast');
const reminderAfterStart = () => new ApiError(400, 'validation_error', 'Напоминание должно быть до начала события', 'events.reminderAfterStart');
const endBeforeStart = () => new ApiError(400, 'validation_error', 'Конец события должен быть позже начала', 'events.endBeforeStart');
const tooLong = () => new ApiError(400, 'validation_error', 'Событие не может длиться дольше двух недель', 'events.tooLong');
const tooFar = () => new ApiError(400, 'validation_error', 'Событие можно добавить не дальше чем на год вперёд', 'events.tooFar');
const alreadyOver = () => new ApiError(400, 'validation_error', 'Это событие уже закончилось', 'events.alreadyOver');
const coverNotFound = () => new ApiError(400, 'validation_error', 'Не получилось найти загруженное фото. Выберите его ещё раз', 'media.uploadedNotFound');

// Событие ещё в списке, пока не закончилось: до конца, а без конца — 3 часа после начала
const notOver = (now: Date) => sql`coalesce(${events.endsAt}, ${events.startsAt} + ${`${EVENT_DEFAULT_DURATION_MS / 1000} seconds`}::interval) > ${now}`;

const isOver = (row: Pick<EventRow, 'startsAt' | 'endsAt'>, now: Date) => eventEndsAt(row).getTime() <= now.getTime();

// Собирает события для ответа: число идущих, несколько аватарок, «иду ли я» и моё напоминание. createdBy наружу не отдаётся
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
  const reminders = meProfileId
    ? await db
        .select({ eventId: eventReminders.eventId, preset: eventReminders.preset, remindAt: eventReminders.remindAt })
        .from(eventReminders)
        .where(and(inArray(eventReminders.eventId, ids), eq(eventReminders.profileId, meProfileId), isNull(eventReminders.sentAt)))
    : [];

  const totals = new Map(counts.map((item) => [item.eventId, Number(item.total)]));
  const myReminders = new Map(reminders.map((item) => [item.eventId, { preset: item.preset, remindAt: item.remindAt.toISOString() }]));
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
    coverUrl: row.coverMediaId ? mediaPath(row.coverMediaId) : null,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt ? row.endsAt.toISOString() : null,
    place: row.place,
    mapPlaceId: row.mapPlaceId,
    description: row.description,
    organizer: row.organizer,
    attendeeCount: totals.get(row.id) ?? 0,
    attendees: shown.get(row.id) ?? [],
    goingByMe: mine.has(row.id),
    myReminder: myReminders.get(row.id) ?? null,
  }));
}

// Список: ещё не закончившиеся события по возрастанию времени; фильтр по категории и поиск по названию, месту, описанию, организатору
export async function listEvents(db: Db, meProfileId: string | null, query: EventsQuery, now: Date): Promise<EventItem[]> {
  const conditions = [notOver(now)];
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
    .orderBy(events.startsAt, events.id);
  return toItems(db, rows, meProfileId);
}

async function findEvent(db: Db, eventId: string): Promise<EventRow> {
  const [row] = await db.select().from(events).where(eq(events.id, eventId));
  if (!row) throw eventNotFound();
  return row;
}

// Одно событие по адресу (в том числе прошедшее — по ссылке его ещё можно посмотреть)
export async function getEvent(db: Db, meProfileId: string | null, eventId: string): Promise<EventItem> {
  return (await toItems(db, [await findEvent(db, eventId)], meProfileId))[0]!;
}

// «Пойду» / отмена: повторное «Пойду» ничего не ломает (запись одна на человека). На прошедшее отметиться нельзя, отменить — можно
export async function setAttending(db: Db, profileId: string, eventId: string, going: boolean, now: Date): Promise<EventItem> {
  const row = await findEvent(db, eventId);
  if (going) {
    if (isOver(row, now)) throw eventEnded();
    await db.insert(eventAttendees).values({ eventId, profileId, createdAt: now }).onConflictDoNothing();
  } else {
    await db.delete(eventAttendees).where(and(eq(eventAttendees.eventId, eventId), eq(eventAttendees.profileId, profileId)));
  }
  return getEvent(db, profileId, eventId);
}

// «Напомнить»: поставить или поменять. Время должно быть в будущем и не позже начала события
export async function setReminder(db: Db, profileId: string, eventId: string, input: SetEventReminderRequest, now: Date): Promise<EventItem> {
  const row = await findEvent(db, eventId);
  if (row.startsAt.getTime() <= now.getTime()) throw eventStarted();
  const remindAt = reminderTime(row.startsAt, input.preset, input.preset === 'custom' ? input.remindAt : null)!;
  if (remindAt.getTime() > row.startsAt.getTime()) throw reminderAfterStart();
  if (remindAt.getTime() <= now.getTime()) throw reminderPast();
  const values = { preset: input.preset, remindAt, sentAt: null };
  await db
    .insert(eventReminders)
    .values({ eventId, profileId, ...values, createdAt: now })
    .onConflictDoUpdate({ target: [eventReminders.eventId, eventReminders.profileId], set: values });
  return getEvent(db, profileId, eventId);
}

export async function removeReminder(db: Db, profileId: string, eventId: string): Promise<EventItem> {
  await findEvent(db, eventId);
  await db.delete(eventReminders).where(and(eq(eventReminders.eventId, eventId), eq(eventReminders.profileId, profileId)));
  return getEvent(db, profileId, eventId);
}

// За один проход — не больше этого числа напоминаний; остальные уйдут на следующей минуте
const REMINDERS_BATCH = 500;

// Отправка наступивших напоминаний (раз в минуту из фоновой уборки). Сначала помечаем отправленным, потом шлём:
// два сервера одновременно не пришлют одно напоминание дважды. Закончившимся событиям не напоминаем
export async function sendDueReminders(db: Db, now: Date, onError: (error: unknown) => void = () => undefined): Promise<number> {
  const batch = await db
    .select({ eventId: eventReminders.eventId, profileId: eventReminders.profileId })
    .from(eventReminders)
    .where(
      and(
        isNull(eventReminders.sentAt),
        lte(eventReminders.remindAt, now),
        inArray(eventReminders.eventId, db.select({ id: events.id }).from(events).where(notOver(now))),
      ),
    )
    .orderBy(eventReminders.remindAt)
    .limit(REMINDERS_BATCH);
  const due: typeof batch = [];
  for (const item of batch) {
    // Пометка с условием «ещё не отправлено»: если другой сервер успел раньше, строка не вернётся
    const marked = await db
      .update(eventReminders)
      .set({ sentAt: now })
      .where(and(eq(eventReminders.eventId, item.eventId), eq(eventReminders.profileId, item.profileId), isNull(eventReminders.sentAt)))
      .returning({ eventId: eventReminders.eventId });
    if (marked.length > 0) due.push(item);
  }
  if (due.length === 0) return 0;
  const titles = new Map(
    (await db.select({ id: events.id, title: events.title }).from(events).where(inArray(events.id, [...new Set(due.map((item) => item.eventId))]))).map((row) => [row.id, row.title]),
  );
  for (const item of due) {
    try {
      // «Кто» в напоминании — сам человек: это не действие другого человека, в ответе списка actor = null
      await notify(db, { type: 'event_reminder', recipientProfileId: item.profileId, actorProfileId: item.profileId, targetId: item.eventId, preview: titles.get(item.eventId) ?? null }, now);
    } catch (error) {
      onError(error);
    }
  }
  return due.length;
}

// ---------- Дальше — только для админа (роль проверяет адрес, до сюда доходит уже проверенный) ----------

type EventInput = z.output<typeof createEventRequestSchema>;

// Проверка дат: конец позже начала, не дольше двух недель, не дальше года вперёд, событие ещё не закончилось
function checkDates(startsAt: Date, endsAt: Date | null, now: Date): void {
  if (endsAt && endsAt.getTime() <= startsAt.getTime()) throw endBeforeStart();
  if (endsAt && endsAt.getTime() - startsAt.getTime() > EVENT_MAX_DURATION_MS) throw tooLong();
  if (startsAt.getTime() - now.getTime() > EVENT_MAX_AHEAD_MS) throw tooFar();
  if (isOver({ startsAt, endsAt }, now)) throw alreadyOver();
}

// Обложка — только фото, которое этот админ сам загрузил для Афиши (purpose = event)
async function checkCover(db: Db, adminAccountId: string, mediaId: string | null | undefined): Promise<void> {
  if (!mediaId) return;
  if (!(await findOwnMedia(db, adminAccountId, mediaId, 'event'))) throw coverNotFound();
}

export async function createEvent(db: Db, adminAccountId: string, input: EventInput, now: Date): Promise<EventItem> {
  const startsAt = new Date(input.startsAt);
  const endsAt = input.endsAt ? new Date(input.endsAt) : null;
  checkDates(startsAt, endsAt, now);
  await checkCover(db, adminAccountId, input.coverMediaId);
  const [row] = await db
    .insert(events)
    .values({ ...input, startsAt, endsAt, createdBy: adminAccountId, createdAt: now })
    .returning();
  return (await toItems(db, [row!], null))[0]!;
}

export async function updateEvent(db: Db, adminAccountId: string, eventId: string, input: z.output<typeof updateEventRequestSchema>, now: Date): Promise<EventItem> {
  const existing = await findEvent(db, eventId);
  const { startsAt: startsInput, endsAt: endsInput, ...rest } = input;
  const startsAt = startsInput === undefined ? existing.startsAt : new Date(startsInput);
  const endsAt = endsInput === undefined ? existing.endsAt : endsInput === null ? null : new Date(endsInput);
  const datesChanged = startsAt.getTime() !== existing.startsAt.getTime() || (endsAt?.getTime() ?? null) !== (existing.endsAt?.getTime() ?? null);
  if (datesChanged) checkDates(startsAt, endsAt, now);
  if (rest.coverMediaId !== undefined && rest.coverMediaId !== existing.coverMediaId) await checkCover(db, adminAccountId, rest.coverMediaId);
  const changes = { ...rest, ...(startsInput === undefined ? {} : { startsAt }), ...(endsInput === undefined ? {} : { endsAt }) };
  if (Object.keys(changes).length > 0) await db.update(events).set(changes).where(eq(events.id, eventId));

  // Событие перенесли: напоминания «за 30 минут / 2 часа / 1 день» сдвигаются вместе с ним. Снова ждут отправки
  // только те, чьё новое время ещё впереди (уже полученное напоминание повторно сразу не придёт).
  // Своё время (custom) остаётся, но если оно оказалось позже нового начала — напомним в момент начала
  if (startsAt.getTime() !== existing.startsAt.getTime()) {
    for (const [preset, offset] of Object.entries(EVENT_REMINDER_OFFSET_MS) as [keyof typeof EVENT_REMINDER_OFFSET_MS, number][]) {
      const remindAt = new Date(startsAt.getTime() - offset);
      await db
        .update(eventReminders)
        .set(remindAt.getTime() > now.getTime() ? { remindAt, sentAt: null } : { remindAt })
        .where(and(eq(eventReminders.eventId, eventId), eq(eventReminders.preset, preset)));
    }
    await db
      .update(eventReminders)
      .set({ remindAt: startsAt })
      .where(and(eq(eventReminders.eventId, eventId), eq(eventReminders.preset, 'custom'), isNull(eventReminders.sentAt), gt(eventReminders.remindAt, startsAt)));
  }
  return getEvent(db, null, eventId);
}

// Удаление: «Пойду», напоминания (каскадом) и уведомления о событии тоже уходят. Обложку уберёт фоновая уборка
export async function deleteEvent(db: Db, eventId: string): Promise<void> {
  const removed = await db.delete(events).where(eq(events.id, eventId)).returning({ id: events.id });
  if (removed.length === 0) throw eventNotFound();
  await removeNotificationsFor(db, [eventId]);
}
