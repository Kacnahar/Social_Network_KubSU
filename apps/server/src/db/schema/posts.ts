// Таблицы МОДУЛЯ «Посты». Работают с открытым профилем; о комнатах и персоне ничего не знают.

import type { Gif } from '@app/shared';
import { index, integer, jsonb, pgTable, primaryKey, text, uuid, type AnyPgColumn } from 'drizzle-orm/pg-core';
import { id, time } from './columns';
import { mediaFiles, profiles } from './core';

export const posts = pgTable(
  'posts',
  {
    id: id(),
    authorProfileId: uuid('author_profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    text: text('text').notNull(),
    // GIF из gifs.ru: идентификатор, адреса и размеры; сам файл у нас не хранится
    gif: jsonb('gif').$type<Gif>(),
    createdAt: time('created_at').notNull(),
  },
  (table) => [
    // Вкладка «Посты» в профиле: посты автора, новые сверху
    index('posts_author_created_idx').on(table.authorProfileId, table.createdAt, table.id),
    // Лента: все посты, новые сверху
    index('posts_created_idx').on(table.createdAt, table.id),
  ],
);

export const postPhotos = pgTable(
  'post_photos',
  {
    postId: uuid('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    mediaId: uuid('media_id')
      .notNull()
      .unique()
      .references(() => mediaFiles.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
  },
  (table) => [primaryKey({ columns: [table.postId, table.position] })],
);

export const postLikes = pgTable(
  'post_likes',
  {
    postId: uuid('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    createdAt: time('created_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.postId, table.profileId] }), index('post_likes_profile_created_idx').on(table.profileId, table.createdAt)],
);

// Комментарии деревом: parentId — на какой комментарий ответ, rootId — верхний комментарий ветки.
// У комментария к самому посту оба поля пустые.
export const postComments = pgTable(
  'post_comments',
  {
    id: id(),
    postId: uuid('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    // Пусто только у удалённого комментария, оставленного в ветке ради ответов («Комментарий удалён»)
    authorProfileId: uuid('author_profile_id').references(() => profiles.id, { onDelete: 'cascade' }),
    parentId: uuid('parent_id').references((): AnyPgColumn => postComments.id, { onDelete: 'cascade' }),
    rootId: uuid('root_id').references((): AnyPgColumn => postComments.id, { onDelete: 'cascade' }),
    text: text('text').notNull(),
    gif: jsonb('gif').$type<Gif>(),
    // Сколько прямых ответов у комментария (вместе с удалёнными «заглушками», пока те стоят в ветке)
    replyCount: integer('reply_count').notNull().default(0),
    // Удалён, но оставлен в ветке: текст, GIF и автор стёрты
    deletedAt: time('deleted_at'),
    createdAt: time('created_at').notNull(),
  },
  (table) => [
    // Комментарии под постом по порядку и их число
    index('post_comments_post_created_idx').on(table.postId, table.createdAt, table.id),
    // Вкладка «Ответы» в профиле: комментарии автора, новые сверху
    index('post_comments_author_created_idx').on(table.authorProfileId, table.createdAt, table.id),
    index('post_comments_parent_idx').on(table.parentId),
    index('post_comments_root_idx').on(table.rootId, table.createdAt),
  ],
);

export const commentLikes = pgTable(
  'comment_likes',
  {
    commentId: uuid('comment_id')
      .notNull()
      .references(() => postComments.id, { onDelete: 'cascade' }),
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    createdAt: time('created_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.commentId, table.profileId] }), index('comment_likes_profile_created_idx').on(table.profileId, table.createdAt)],
);

// Жалобы на посты и комментарии. Разбирать их будет админ (админка — позже)
export const postReports = pgTable('post_reports', {
  id: id(),
  reporterProfileId: uuid('reporter_profile_id').references(() => profiles.id, { onDelete: 'set null' }),
  targetType: text('target_type', { enum: ['post', 'comment'] }).notNull(),
  // Без внешнего ключа: жалоба должна пережить удаление самой записи автором
  targetId: uuid('target_id').notNull(),
  // Автор записи на момент жалобы: чтобы админ мог принять меры и после удаления записи
  targetAuthorProfileId: uuid('target_author_profile_id').references(() => profiles.id, { onDelete: 'set null' }),
  reason: text('reason').notNull(),
  status: text('status', { enum: ['new', 'closed'] })
    .notNull()
    .default('new'),
  // Чем закончился разбор: запись удалена админом или жалоба отклонена
  resolution: text('resolution', { enum: ['removed', 'dismissed'] }),
  resolvedAt: time('resolved_at'),
  createdAt: time('created_at').notNull(),
});
