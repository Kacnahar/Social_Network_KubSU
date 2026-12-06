// Таблицы МОДУЛЯ «Форум». Работают с открытым профилем; о комнатах и персоне ничего не знают.
// Всё удаляется каскадом: тема уносит сообщения, фото, вложения и лайки; сообщение — свои вложения и лайки; аккаунт — всё своё.
// Файлы с диска стирает код (deleteMedia), каскад убирает только строки.

import { sql } from 'drizzle-orm';
import { boolean, index, integer, pgTable, primaryKey, text, uuid, type AnyPgColumn } from 'drizzle-orm/pg-core';
import { FORUM_CATEGORY_IDS } from '@app/shared';
import { id, time } from './columns';
import { mediaFiles, profiles } from './core';

const author = () =>
  uuid('author_profile_id')
    .notNull()
    .references(() => profiles.id, { onDelete: 'cascade' });

export const forumTopics = pgTable(
  'forum_topics',
  {
    id: id(),
    authorProfileId: author(),
    category: text('category', { enum: FORUM_CATEGORY_IDS }).notNull(),
    title: text('title').notNull(),
    text: text('text').notNull(),
    isQuestion: boolean('is_question').notNull().default(false),
    // Закрепляет только админ (пока — тестовые данные разработки)
    pinned: boolean('pinned').notNull().default(false),
    createdAt: time('created_at').notNull(),
    // Таймер: после closes_at писать нельзя, после deletes_at тему удаляет фоновая уборка.
    // Значения по умолчанию нужны только старым строкам при миграции — код всегда задаёт обе даты сам
    closesAt: time('closes_at')
      .notNull()
      .default(sql`now() + interval '7 days'`),
    deletesAt: time('deletes_at')
      .notNull()
      .default(sql`now() + interval '10 days'`),
  },
  (table) => [index('forum_topics_created_idx').on(table.createdAt), index('forum_topics_deletes_idx').on(table.deletesAt)],
);

export const forumTopicPhotos = pgTable(
  'forum_topic_photos',
  {
    topicId: uuid('topic_id')
      .notNull()
      .references(() => forumTopics.id, { onDelete: 'cascade' }),
    mediaId: uuid('media_id')
      .notNull()
      .unique()
      .references(() => mediaFiles.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
  },
  (table) => [primaryKey({ columns: [table.topicId, table.position] })],
);

export const forumMessages = pgTable(
  'forum_messages',
  {
    id: id(),
    topicId: uuid('topic_id')
      .notNull()
      .references(() => forumTopics.id, { onDelete: 'cascade' }),
    authorProfileId: author(),
    parentId: uuid('parent_id').references((): AnyPgColumn => forumMessages.id, { onDelete: 'set null' }),
    text: text('text').notNull(),
    isBest: boolean('is_best').notNull().default(false),
    createdAt: time('created_at').notNull(),
  },
  (table) => [index('forum_messages_topic_created_idx').on(table.topicId, table.createdAt)],
);

// Вложения сообщения по скрепке: фото (purpose=forum) и файлы (purpose=forum_file), по порядку
export const forumMessageAttachments = pgTable(
  'forum_message_attachments',
  {
    messageId: uuid('message_id')
      .notNull()
      .references(() => forumMessages.id, { onDelete: 'cascade' }),
    mediaId: uuid('media_id')
      .notNull()
      .unique()
      .references(() => mediaFiles.id, { onDelete: 'cascade' }),
    kind: text('kind', { enum: ['photo', 'file'] }).notNull(),
    // Имя файла, как его увидят другие (у фото нет)
    fileName: text('file_name'),
    position: integer('position').notNull(),
  },
  (table) => [primaryKey({ columns: [table.messageId, table.position] })],
);

export const forumTopicLikes = pgTable(
  'forum_topic_likes',
  {
    topicId: uuid('topic_id')
      .notNull()
      .references(() => forumTopics.id, { onDelete: 'cascade' }),
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    createdAt: time('created_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.topicId, table.profileId] }), index('forum_topic_likes_profile_created_idx').on(table.profileId, table.createdAt)],
);

export const forumMessageLikes = pgTable(
  'forum_message_likes',
  {
    messageId: uuid('message_id')
      .notNull()
      .references(() => forumMessages.id, { onDelete: 'cascade' }),
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    createdAt: time('created_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.messageId, table.profileId] }), index('forum_message_likes_profile_created_idx').on(table.profileId, table.createdAt)],
);
