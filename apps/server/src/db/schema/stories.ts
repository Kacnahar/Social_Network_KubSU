// Таблицы МОДУЛЯ «Истории». Работают с открытым профилем; о комнатах и персоне ничего не знают.

import { boolean, jsonb, pgTable, primaryKey, text, uuid } from 'drizzle-orm/pg-core';
import { STORY_MEDIA_TYPES, STORY_TEXT_BGS, STORY_VISIBILITIES, type StoryOverlay } from '@app/shared';
import { id, time } from './columns';
import { mediaFiles, profiles } from './core';

export const stories = pgTable('stories', {
  id: id(),
  authorProfileId: uuid('author_profile_id')
    .notNull()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  // У текстовой истории файла нет
  mediaId: uuid('media_id')
    .unique()
    .references(() => mediaFiles.id, { onDelete: 'cascade' }),
  mediaType: text('media_type', { enum: STORY_MEDIA_TYPES }).notNull().default('photo'),
  // Фон текстовой истории (только у mediaType = text)
  textBg: text('text_bg', { enum: STORY_TEXT_BGS }),
  // Кто видит: all / students / friends (старым историям — friends)
  visibility: text('visibility', { enum: STORY_VISIBILITIES }).notNull().default('friends'),
  // Подпись к фото или сам текст текстовой истории
  caption: text('caption').notNull(),
  // Объекты редактора поверх фото (текст, рисунок, GIF, отметки, трек)
  overlay: jsonb('overlay').$type<StoryOverlay>(),
  createdAt: time('created_at').notNull(),
  // Через 24 часа после публикации; после этого история не отдаётся ни одним запросом
  expiresAt: time('expires_at').notNull(),
});

// Фото-слои истории (добавленные из галереи): живут и удаляются вместе с историей
export const storyLayerMedia = pgTable(
  'story_layer_media',
  {
    storyId: uuid('story_id')
      .notNull()
      .references(() => stories.id, { onDelete: 'cascade' }),
    mediaId: uuid('media_id')
      .notNull()
      .unique()
      .references(() => mediaFiles.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.storyId, table.mediaId] })],
);

export const storyViews = pgTable(
  'story_views',
  {
    storyId: uuid('story_id')
      .notNull()
      .references(() => stories.id, { onDelete: 'cascade' }),
    viewerProfileId: uuid('viewer_profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    viewedAt: time('viewed_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.storyId, table.viewerProfileId] })],
);

// Лайк истории: один от человека. Снятый лайк не удаляется (active = false), чтобы повторное нажатие
// не присылало автору уведомление ещё раз
export const storyLikes = pgTable(
  'story_likes',
  {
    storyId: uuid('story_id')
      .notNull()
      .references(() => stories.id, { onDelete: 'cascade' }),
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    active: boolean('active').notNull().default(true),
    createdAt: time('created_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.storyId, table.profileId] })],
);

// Старые ответы зрителей (до 2026-12-08). Новые ответы уходят в личную переписку с автором, сюда больше не пишутся
export const storyReplies = pgTable('story_replies', {
  id: id(),
  storyId: uuid('story_id')
    .notNull()
    .references(() => stories.id, { onDelete: 'cascade' }),
  authorProfileId: uuid('author_profile_id')
    .notNull()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  text: text('text'),
  gifUrl: text('gif_url'),
  gifTitle: text('gif_title'),
  createdAt: time('created_at').notNull(),
});
