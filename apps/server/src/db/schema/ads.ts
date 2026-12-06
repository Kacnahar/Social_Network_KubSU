// Таблицы МОДУЛЯ «Объявления». Работают с открытым профилем; о комнатах и персоне ничего не знают.
// Объявление удаляется вместе с профилем автора (каскадом) и уносит строки своих фото; сами файлы фото
// удаляет сервис модуля (и при удалении аккаунта — ядро, вместе со всеми фото владельца).

import { AD_TYPES, type MessengerId } from '@app/shared';
import { date, index, integer, jsonb, pgTable, primaryKey, text, uuid } from 'drizzle-orm/pg-core';
import { id, time } from './columns';
import { mediaFiles, profiles } from './core';

export const ads = pgTable(
  'ads',
  {
    id: id(),
    authorProfileId: uuid('author_profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    type: text('type', { enum: AD_TYPES }).notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    // null — «Договорная»; у вакансии всегда null (зарплата — в характеристиках)
    price: integer('price'),
    // Характеристики своего типа; проверяются схемой из общих типов при каждой записи
    details: jsonb('details').$type<Record<string, unknown>>().notNull(),
    // Телефон для связи (10 цифр без +7) и мессенджеры на нём — по желанию автора (решение 2026-12-06)
    phone: text('phone'),
    messengers: jsonb('messengers').$type<MessengerId[]>().notNull().default([]),
    createdAt: time('created_at').notNull(),
    updatedAt: time('updated_at').notNull(),
    // До этой даты объявление в списке; потом его видит только автор (может продлить)
    expiresAt: time('expires_at').notNull(),
  },
  (table) => [
    // Список: активные объявления, новые сверху
    index('ads_expires_created_idx').on(table.expiresAt, table.createdAt),
    // Объявления автора (число на странице объявления, удаление аккаунта)
    index('ads_author_created_idx').on(table.authorProfileId, table.createdAt),
  ],
);

export const adPhotos = pgTable(
  'ad_photos',
  {
    adId: uuid('ad_id')
      .notNull()
      .references(() => ads.id, { onDelete: 'cascade' }),
    mediaId: uuid('media_id')
      .notNull()
      .unique()
      .references(() => mediaFiles.id, { onDelete: 'cascade' }),
    // Порядок: 1 — обложка
    position: integer('position').notNull(),
  },
  (table) => [primaryKey({ columns: [table.adId, table.position] })],
);

// Избранное (♡): кто какое объявление сохранил. Уходит вместе с объявлением и с профилем
export const adFavorites = pgTable(
  'ad_favorites',
  {
    adId: uuid('ad_id')
      .notNull()
      .references(() => ads.id, { onDelete: 'cascade' }),
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    createdAt: time('created_at').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.adId, table.profileId] }),
    // Список «Избранное»: мои, новые сверху
    index('ad_favorites_profile_created_idx').on(table.profileId, table.createdAt),
  ],
);

// Просмотры для статистики автора: одна строка на человека в день (день — по московскому времени).
// Свои просмотры не пишутся. Автор видит только числа, а не кто смотрел
export const adViews = pgTable(
  'ad_views',
  {
    adId: uuid('ad_id')
      .notNull()
      .references(() => ads.id, { onDelete: 'cascade' }),
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    day: date('day', { mode: 'string' }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.adId, table.profileId, table.day] })],
);

// «Написали»: кто впервые написал автору с карточкой этого объявления (одна строка на человека).
// Строку добавляет модуль сообщений при отправке такого сообщения автору
export const adContacts = pgTable(
  'ad_contacts',
  {
    adId: uuid('ad_id')
      .notNull()
      .references(() => ads.id, { onDelete: 'cascade' }),
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    createdAt: time('created_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.adId, table.profileId] })],
);
