// «Мне нравится»: собирает мои лайки из постов, комментариев и форума. Своих таблиц нет — читает таблицы лайков
// самих модулей (как «Лента», это сборщик). Запись исчезает отсюда сама: лайки удаляются каскадом вместе с оригиналом.
// Посты закрытых аккаунтов (и комментарии под ними) показываются, только пока я их друг.
// Записи людей, с которыми у меня блокировка (в любую сторону), здесь не показываются: ни их записи, ни записи в их постах и темах.

import { LIKES_PAGE_SIZE, LIKE_TEXT_MAX, mediaPath, type LikeTarget, type LikedItem, type LikesFilter, type LikesPage } from '@app/shared';
import { and, desc, eq, inArray, lt, or, type SQL, isNull } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';
import { z } from 'zod';
import { ApiError } from '../../core/errors';
import { notBlockedWith } from '../../core/blocks/service';
import { visibleAuthor } from '../../core/friends/service';
import { loadAuthors, type ProfileRef } from '../../core/profile/service';
import type { Db } from '../../db/client';
import { commentLikes, forumMessageLikes, forumMessages, forumTopicLikes, forumTopicPhotos, forumTopics, postComments, postLikes, postPhotos, posts } from '../../db/schema';

type Cursor = { at: Date; id: string };
type Found = { type: LikeTarget; id: string; likedAt: Date; text: string; authorId: string; postId: string | null; topicId: string | null; contextTitle: string | null };
// Какие записи брать: свежее курсора, одну конкретную или все
type Query = { me: string; cursor: Cursor | null; only?: string; limit: number };

const cursorSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z_[0-9a-f-]{36}$/);

function decodeCursor(raw: string | undefined): Cursor | null {
  if (raw === undefined) return null;
  const parsed = cursorSchema.safeParse(raw);
  if (!parsed.success) throw new ApiError(400, 'validation_error', 'Некорректный запрос', 'common.badRequest');
  const [iso, id] = parsed.data.split('_') as [string, string];
  return { at: new Date(iso), id };
}

const short = (text: string): string => {
  const line = text.replace(/\s+/g, ' ').trim();
  return line.length > LIKE_TEXT_MAX ? `${line.slice(0, LIKE_TEXT_MAX).trimEnd()}…` : line;
};

type LikeTable = { profileId: AnyPgColumn; createdAt: AnyPgColumn };
const conditions = (table: LikeTable, target: AnyPgColumn, pick: Query): SQL =>
  and(
    eq(table.profileId, pick.me),
    pick.only ? eq(target, pick.only) : undefined,
    pick.cursor ? or(lt(table.createdAt, pick.cursor.at), and(eq(table.createdAt, pick.cursor.at), lt(target, pick.cursor.id))) : undefined,
  )!;

const SOURCES: Record<LikeTarget, (db: Db, pick: Query) => Promise<Found[]>> = {
  post: async (db, pick) => {
    const rows = await db
      .select({ id: posts.id, likedAt: postLikes.createdAt, text: posts.text, authorId: posts.authorProfileId })
      .from(postLikes)
      .innerJoin(posts, eq(posts.id, postLikes.postId))
      // Пост закрытого аккаунта виден только его друзьям — даже если лайк остался с тех времён, когда дружили
      .where(and(conditions(postLikes, postLikes.postId, pick), visibleAuthor(posts.authorProfileId, pick.me)))
      .orderBy(desc(postLikes.createdAt), desc(postLikes.postId))
      .limit(pick.limit);
    return rows.map((row) => ({ ...row, type: 'post' as const, postId: row.id, topicId: null, contextTitle: null }));
  },
  comment: async (db, pick) => {
    const rows = await db
      .select({ id: postComments.id, likedAt: commentLikes.createdAt, text: postComments.text, authorId: postComments.authorProfileId, postId: posts.id, postText: posts.text })
      .from(commentLikes)
      .innerJoin(postComments, eq(postComments.id, commentLikes.commentId))
      .innerJoin(posts, eq(posts.id, postComments.postId))
      .where(and(conditions(commentLikes, commentLikes.commentId, pick), visibleAuthor(posts.authorProfileId, pick.me), notBlockedWith(postComments.authorProfileId, pick.me), isNull(postComments.deletedAt)))
      .orderBy(desc(commentLikes.createdAt), desc(commentLikes.commentId))
      .limit(pick.limit);
    // Удалённый комментарий («заглушка» без автора) в списке понравившегося не показываем
    return rows.flatMap(({ postText, authorId, ...row }) =>
      authorId ? [{ ...row, authorId, type: 'comment' as const, topicId: null, contextTitle: short(postText) || 'с фото' }] : [],
    );
  },
  forum_topic: async (db, pick) => {
    const rows = await db
      .select({ id: forumTopics.id, likedAt: forumTopicLikes.createdAt, text: forumTopics.title, authorId: forumTopics.authorProfileId })
      .from(forumTopicLikes)
      .innerJoin(forumTopics, eq(forumTopics.id, forumTopicLikes.topicId))
      .where(and(conditions(forumTopicLikes, forumTopicLikes.topicId, pick), notBlockedWith(forumTopics.authorProfileId, pick.me)))
      .orderBy(desc(forumTopicLikes.createdAt), desc(forumTopicLikes.topicId))
      .limit(pick.limit);
    return rows.map((row) => ({ ...row, type: 'forum_topic' as const, postId: null, topicId: row.id, contextTitle: null }));
  },
  forum_message: async (db, pick) => {
    const rows = await db
      .select({ id: forumMessages.id, likedAt: forumMessageLikes.createdAt, text: forumMessages.text, authorId: forumMessages.authorProfileId, topicId: forumTopics.id, title: forumTopics.title })
      .from(forumMessageLikes)
      .innerJoin(forumMessages, eq(forumMessages.id, forumMessageLikes.messageId))
      .innerJoin(forumTopics, eq(forumTopics.id, forumMessages.topicId))
      .where(and(conditions(forumMessageLikes, forumMessageLikes.messageId, pick), notBlockedWith(forumMessages.authorProfileId, pick.me), notBlockedWith(forumTopics.authorProfileId, pick.me)))
      .orderBy(desc(forumMessageLikes.createdAt), desc(forumMessageLikes.messageId))
      .limit(pick.limit);
    return rows.map(({ title, ...row }) => ({ ...row, type: 'forum_message' as const, postId: null, contextTitle: title }));
  },
};

const TYPES_OF: Record<LikesFilter, readonly LikeTarget[]> = {
  all: ['post', 'comment', 'forum_topic', 'forum_message'],
  post: ['post'],
  comment: ['comment'],
  forum: ['forum_topic', 'forum_message'],
};

async function previews(db: Db, found: Found[]): Promise<Map<string, string>> {
  const postIds = found.filter((item) => item.type === 'post').map((item) => item.id);
  const topicIds = found.filter((item) => item.type === 'forum_topic').map((item) => item.id);
  const [postRows, topicRows] = await Promise.all([
    postIds.length ? db.select({ id: postPhotos.postId, mediaId: postPhotos.mediaId }).from(postPhotos).where(inArray(postPhotos.postId, postIds)).orderBy(desc(postPhotos.position)) : Promise.resolve([]),
    topicIds.length ? db.select({ id: forumTopicPhotos.topicId, mediaId: forumTopicPhotos.mediaId }).from(forumTopicPhotos).where(inArray(forumTopicPhotos.topicId, topicIds)).orderBy(desc(forumTopicPhotos.position)) : Promise.resolve([]),
  ]);
  // Идём от последнего фото к первому: в итоге остаётся первое
  return new Map([...postRows, ...topicRows].map((row) => [row.id, mediaPath(row.mediaId)]));
}

async function toItems(db: Db, found: Found[]): Promise<LikedItem[]> {
  const [authors, pictures] = await Promise.all([loadAuthors(db, found.map((item) => item.authorId)), previews(db, found)]);
  return found.map((item) => ({
    type: item.type,
    id: item.id,
    text: short(item.text),
    author: authors.get(item.authorId)!,
    previewUrl: pictures.get(item.id) ?? null,
    likedAt: item.likedAt.toISOString(),
    postId: item.postId,
    topicId: item.topicId,
    contextTitle: item.contextTitle,
  }));
}

export async function listMyLikes(db: Db, me: ProfileRef, filter: LikesFilter, before: string | undefined): Promise<LikesPage> {
  const pick: Query = { me: me.profileId, cursor: decodeCursor(before), limit: LIKES_PAGE_SIZE + 1 };
  const lists = await Promise.all(TYPES_OF[filter].map((type) => SOURCES[type](db, pick)));
  // Новые сверху; при равном времени — по идентификатору, так же, как в условии курсора
  const merged = lists.flat().sort((a, b) => b.likedAt.getTime() - a.likedAt.getTime() || (a.id < b.id ? 1 : -1));
  const page = merged.slice(0, LIKES_PAGE_SIZE);
  const last = page.at(-1);
  return { items: await toItems(db, page), nextCursor: merged.length > LIKES_PAGE_SIZE && last ? `${last.likedAt.toISOString()}_${last.id}` : null };
}

// Один пункт: приложение спрашивает перед переходом, существует ли ещё оригинал
export async function getMyLike(db: Db, me: ProfileRef, type: LikeTarget, id: string): Promise<LikedItem> {
  const found = await SOURCES[type](db, { me: me.profileId, cursor: null, only: id, limit: 1 });
  if (found.length === 0) throw new ApiError(404, 'not_found', 'Публикация удалена', 'posts.deleted');
  return (await toItems(db, found))[0]!;
}
