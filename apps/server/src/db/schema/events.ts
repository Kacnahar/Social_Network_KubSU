// Таблицы МОДУЛЯ «Афиша». Работают с открытым профилем; о комнатах и персоне ничего не знают.

import { pgTable, primaryKey, text, uuid } from 'drizzle-orm/pg-core';
import { EVENT_CATEGORIES } from '@app/shared';
import { id, time } from './columns';
import { accounts, profiles } from './core';

export const events = pgTable('events', {
  id: id(),
  title: text('title').notNull(),
  category: text('category', { enum: EVENT_CATEGORIES }).notNull(),
  coverUrl: text('cover_url'),
  startsAt: time('starts_at').notNull(),
  place: text('place').notNull(),
  description: text('description').notNull(),
  organizer: text('organizer').notNull(),
  // Кто из админов добавил; в ответах сервера не отдаётся. Аккаунт удалили — событие остаётся
  createdBy: uuid('created_by').references(() => accounts.id, { onDelete: 'set null' }),
  createdAt: time('created_at').notNull(),
});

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
  (table) => [primaryKey({ columns: [table.eventId, table.profileId] })],
);
