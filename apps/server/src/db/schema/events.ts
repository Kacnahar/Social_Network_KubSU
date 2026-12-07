// Таблицы МОДУЛЯ «Афиша». Работают с открытым профилем; о комнатах и персоне ничего не знают.

import { EVENT_CATEGORIES, EVENT_REMINDER_PRESETS } from '@app/shared';
import { index, pgTable, primaryKey, text, uuid } from 'drizzle-orm/pg-core';
import { id, time } from './columns';
import { accounts, mediaFiles, profiles } from './core';

export const events = pgTable(
  'events',
  {
    id: id(),
    title: text('title').notNull(),
    category: text('category', { enum: EVENT_CATEGORIES }).notNull(),
    // Обложка — фото на нашем сервере (служебные данные стёрты при загрузке). Фото удалили — обложки нет
    coverMediaId: uuid('cover_media_id').references(() => mediaFiles.id, { onDelete: 'set null' }),
    startsAt: time('starts_at').notNull(),
    // null — конец не указан (тогда событие считается идущим 3 часа)
    endsAt: time('ends_at'),
    place: text('place').notNull(),
    // Метка места на 3D карте; пока карта не умеет показывать точки, остаётся пустой
    mapPlaceId: text('map_place_id'),
    description: text('description').notNull(),
    organizer: text('organizer').notNull(),
    // Кто из админов добавил; в ответах сервера не отдаётся. Аккаунт удалили — событие остаётся
    createdBy: uuid('created_by').references(() => accounts.id, { onDelete: 'set null' }),
    createdAt: time('created_at').notNull(),
  },
  (table) => [index('events_starts_at_idx').on(table.startsAt)],
);

export const eventAttendees = pgTable(
  'event_attendees',
  {
    eventId: uuid('event_id')
      .notNull()
      .references(() => events.id, { onDelete: 'cascade' }),
    // Открытый профиль человека, который идёт; пропадает вместе с профилем (удаление аккаунта)
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    createdAt: time('created_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.eventId, table.profileId] }), index('event_attendees_profile_idx').on(table.profileId)],
);

// «Напомнить»: одно напоминание на человека и событие. Видит его только сам человек.
// Удалили событие или аккаунт — напоминание уходит каскадом
export const eventReminders = pgTable(
  'event_reminders',
  {
    eventId: uuid('event_id')
      .notNull()
      .references(() => events.id, { onDelete: 'cascade' }),
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    // За сколько до начала (30m / 2h / 1d) — при переносе события время сдвигается; custom — своё время, не сдвигается
    preset: text('preset', { enum: EVENT_REMINDER_PRESETS }).notNull(),
    remindAt: time('remind_at').notNull(),
    // Когда уведомление отправлено; null — ещё ждёт
    sentAt: time('sent_at'),
    createdAt: time('created_at').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.eventId, table.profileId] }),
    index('event_reminders_due_idx').on(table.remindAt),
    index('event_reminders_profile_idx').on(table.profileId),
  ],
);
