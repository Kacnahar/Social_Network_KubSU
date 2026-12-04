// Таблицы МОДУЛЯ «Форум». Работают с открытым профилем; о комнатах и персоне ничего не знают.
// Всё удаляется каскадом: тема уносит сообщения, фото и лайки; сообщение — свои лайки; аккаунт — всё своё.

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
  },
  (table) => [index('forum_topics_created_idx').on(table.createdAt)],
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
