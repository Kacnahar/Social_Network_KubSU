// МОДУЛЬ «Форум»: темы, сообщения, лайки, лучший ответ.

import {
  FORUM_MESSAGES_LIMIT,
  FORUM_TOPICS_LIMIT,
  mediaPath,
  type createForumMessageRequestSchema,
  type createForumTopicRequestSchema,
  type ForumMessage,
  type ForumThread,
  type ForumTopic,
  type LikeResponse,
} from '@app/shared';
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import type { z } from 'zod';
import { blockSidesOf, hasBlocked, isBlockedEitherWay, notBlockedBy, notBlockedWith, onBlock, unlessBlocked } from '../../core/blocks/service';
import { notifySafely, removeNotificationsFor } from '../../core/notifications/service';
import { ApiError } from '../../core/errors';
import { deleteMedia, type MediaDeps } from '../../core/media/service';
import { loadAuthors, type ProfileRef } from '../../core/profile/service';
import type { Db, Tx } from '../../db/client';
import { forumMessageLikes, forumMessages, forumTopicLikes, forumTopicPhotos, forumTopics, mediaFiles } from '../../db/schema';

type TopicRow = typeof forumTopics.$inferSelect;
type MessageRow = typeof forumMessages.$inferSelect;
// Кто смотрит: профиль (если заполнен) и админ ли он — админ может удалить любую запись
export type Viewer = { profileId: string | null; isAdmin: boolean };

const count = sql<number>`count(*)::int`;
const topicNotFound = () => new ApiError(404, 'not_found', 'Такой темы нет', 'forum.topicNotFound');
const messageNotFound = () => new ApiError(404, 'not_found', 'Такого сообщения нет', 'forum.messageNotFound');

async function topicRow(db: Db, topicId: string): Promise<TopicRow> {
  const [row] = await db.select().from(forumTopics).where(eq(forumTopics.id, topicId));
  if (!row) throw topicNotFound();
  return row;
}

// Тема, которую смотрящему можно видеть: тема человека, с которым у него блокировка, — «такой темы нет»
async function visibleTopicRow(db: Db, topicId: string, viewerProfileId: string | null): Promise<TopicRow> {
  const row = await topicRow(db, topicId);
  if (await isBlockedEitherWay(db, viewerProfileId, row.authorProfileId)) throw topicNotFound();
  return row;
}

// При блокировке убираем лайки человека на темах и сообщениях другого (ядро вызывает для обеих сторон)
onBlock(async (tx: Tx, liker: string, author: string) => {
  await tx
    .delete(forumTopicLikes)
    .where(and(eq(forumTopicLikes.profileId, liker), inArray(forumTopicLikes.topicId, tx.select({ id: forumTopics.id }).from(forumTopics).where(eq(forumTopics.authorProfileId, author)))));
  await tx
    .delete(forumMessageLikes)
    .where(and(eq(forumMessageLikes.profileId, liker), inArray(forumMessageLikes.messageId, tx.select({ id: forumMessages.id }).from(forumMessages).where(eq(forumMessages.authorProfileId, author)))));
});

async function messageRow(db: Db, messageId: string): Promise<MessageRow> {
  const [row] = await db.select().from(forumMessages).where(eq(forumMessages.id, messageId));
  if (!row) throw messageNotFound();
  return row;
}

// Скрыто ли сообщение от смотрящего так, будто его нет: тема человека, с которым блокировка, или автор сообщения
// заблокировал смотрящего. (Если смотрящий сам заблокировал автора, сообщение для него есть — «скрыто» на месте.)
async function messageHidden(db: Db, message: MessageRow, viewerProfileId: string | null): Promise<boolean> {
  if (viewerProfileId !== null && (await hasBlocked(db, message.authorProfileId, viewerProfileId))) return true;
  const topic = await topicRow(db, message.topicId);
  return isBlockedEitherWay(db, viewerProfileId, topic.authorProfileId);
}

async function toTopics(db: Db, rows: TopicRow[], viewer: Viewer): Promise<ForumTopic[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((row) => row.id);
  const [authors, photos, likes, mine, messages, best] = await Promise.all([
    loadAuthors(
      db,
      rows.map((row) => row.authorProfileId),
    ),
    db
      .select({
        topicId: forumTopicPhotos.topicId,
        mediaId: forumTopicPhotos.mediaId,
        width: mediaFiles.width,
        height: mediaFiles.height,
      })
      .from(forumTopicPhotos)
      .innerJoin(mediaFiles, eq(mediaFiles.id, forumTopicPhotos.mediaId))
      .where(inArray(forumTopicPhotos.topicId, ids))
      .orderBy(asc(forumTopicPhotos.position)),
    db.select({ topicId: forumTopicLikes.topicId, count }).from(forumTopicLikes).where(inArray(forumTopicLikes.topicId, ids)).groupBy(forumTopicLikes.topicId),
    viewer.profileId
      ? db
          .select({ topicId: forumTopicLikes.topicId })
          .from(forumTopicLikes)
          .where(and(inArray(forumTopicLikes.topicId, ids), eq(forumTopicLikes.profileId, viewer.profileId)))
      : Promise.resolve([]),
    // Сообщения тех, кто заблокировал смотрящего, для него как удалённые: не считаем и не показываем лучшим ответом
    db
      .select({ topicId: forumMessages.topicId, count })
      .from(forumMessages)
      .where(and(inArray(forumMessages.topicId, ids), notBlockedBy(forumMessages.authorProfileId, viewer.profileId)))
      .groupBy(forumMessages.topicId),
    db
      .select({ topicId: forumMessages.topicId, id: forumMessages.id })
      .from(forumMessages)
      .where(and(inArray(forumMessages.topicId, ids), eq(forumMessages.isBest, true), notBlockedBy(forumMessages.authorProfileId, viewer.profileId))),
  ]);
  const likeCounts = new Map(likes.map((row) => [row.topicId, row.count]));
  const messageCounts = new Map(messages.map((row) => [row.topicId, row.count]));
  const bestIds = new Map(best.map((row) => [row.topicId, row.id]));
  const likedByMe = new Set(mine.map((row) => row.topicId));
  return rows.map((row) => ({
    topicId: row.id,
    category: row.category,
    title: row.title,
    text: row.text,
    author: authors.get(row.authorProfileId)!,
    photos: photos
      .filter((photo) => photo.topicId === row.id)
      .map((photo) => ({
        url: mediaPath(photo.mediaId),
        width: photo.width,
        height: photo.height,
      })),
    pinned: row.pinned,
    isQuestion: row.isQuestion,
    bestMessageId: bestIds.get(row.id) ?? null,
    likeCount: likeCounts.get(row.id) ?? 0,
    likedByMe: likedByMe.has(row.id),
    messageCount: messageCounts.get(row.id) ?? 0,
    createdAt: row.createdAt.toISOString(),
    canDelete: viewer.isAdmin || row.authorProfileId === viewer.profileId,
  }));
}

async function toMessages(db: Db, all: MessageRow[], topicAuthorId: string, viewer: Viewer): Promise<ForumMessage[]> {
  const sides = await blockSidesOf(db, viewer.profileId);
  // Сообщения того, кто заблокировал смотрящего, для смотрящего не существуют — как удалённые
  const rows = all.filter((row) => !sides.againstMe.has(row.authorProfileId));
  if (rows.length === 0) return [];
  const ids = rows.map((row) => row.id);
  const parentIds = [...new Set(rows.flatMap((row) => (row.parentId ? [row.parentId] : [])))];
  const [authors, likes, mine, parents] = await Promise.all([
    loadAuthors(
      db,
      rows.map((row) => row.authorProfileId),
    ),
    db.select({ messageId: forumMessageLikes.messageId, count }).from(forumMessageLikes).where(inArray(forumMessageLikes.messageId, ids)).groupBy(forumMessageLikes.messageId),
    viewer.profileId
      ? db
          .select({ messageId: forumMessageLikes.messageId })
          .from(forumMessageLikes)
          .where(and(inArray(forumMessageLikes.messageId, ids), eq(forumMessageLikes.profileId, viewer.profileId)))
      : Promise.resolve([]),
    parentIds.length > 0 && sides.againstMe.size > 0
      ? db.select({ id: forumMessages.id, authorProfileId: forumMessages.authorProfileId }).from(forumMessages).where(inArray(forumMessages.id, parentIds))
      : Promise.resolve([]),
  ]);
  const likeCounts = new Map(likes.map((row) => [row.messageId, row.count]));
  const likedByMe = new Set(mine.map((row) => row.messageId));
  // Ответы на «удалённое» для смотрящего сообщение — без цитаты, ровно как после настоящего удаления (там parentId обнуляется)
  const goneParents = new Set(parents.filter((row) => sides.againstMe.has(row.authorProfileId)).map((row) => row.id));
  return rows.map((row) => {
    // Сообщение того, кого смотрящий сам заблокировал: место в чате остаётся, но без текста и лайков — «Сообщение скрыто»
    const fromBlocked = sides.byMe.has(row.authorProfileId);
    return {
      messageId: row.id,
      topicId: row.topicId,
      parentId: row.parentId && !goneParents.has(row.parentId) ? row.parentId : null,
      author: authors.get(row.authorProfileId)!,
      text: fromBlocked ? '' : row.text,
      likeCount: fromBlocked ? 0 : (likeCounts.get(row.id) ?? 0),
      likedByMe: !fromBlocked && likedByMe.has(row.id),
      createdAt: row.createdAt.toISOString(),
      canDelete: viewer.isAdmin || (viewer.profileId !== null && (row.authorProfileId === viewer.profileId || topicAuthorId === viewer.profileId)),
      fromBlocked,
    };
  });
}

export async function listTopics(db: Db, viewer: Viewer): Promise<ForumTopic[]> {
  // Темы людей, с которыми у смотрящего блокировка, в списке не показываются
  const rows = await db
    .select()
    .from(forumTopics)
    .where(notBlockedWith(forumTopics.authorProfileId, viewer.profileId))
    .orderBy(desc(forumTopics.pinned), desc(forumTopics.createdAt))
    .limit(FORUM_TOPICS_LIMIT);
  return toTopics(db, rows, viewer);
}

export async function getThread(db: Db, topicId: string, viewer: Viewer): Promise<ForumThread> {
  const row = await visibleTopicRow(db, topicId, viewer.profileId);
  // Берём самые новые сообщения, показываем по порядку
  const latest = await db.select().from(forumMessages).where(and(eq(forumMessages.topicId, topicId), notBlockedBy(forumMessages.authorProfileId, viewer.profileId))).orderBy(desc(forumMessages.createdAt), desc(forumMessages.id)).limit(FORUM_MESSAGES_LIMIT);
  return {
    topic: (await toTopics(db, [row], viewer))[0]!,
    messages: await toMessages(db, latest.reverse(), row.authorProfileId, viewer),
  };
}

export async function createTopic(db: Db, me: ProfileRef, accountId: string, input: z.output<typeof createForumTopicRequestSchema>): Promise<ForumTopic> {
  if (input.photoMediaIds.length > 0) {
    // Прикрепить можно только свои фото, загруженные для форума и ещё нигде не использованные
    const owned = await db
      .select({ id: mediaFiles.id })
      .from(mediaFiles)
      .where(and(inArray(mediaFiles.id, input.photoMediaIds), eq(mediaFiles.ownerAccountId, accountId), eq(mediaFiles.purpose, 'forum')));
    const used = await db.select({ mediaId: forumTopicPhotos.mediaId }).from(forumTopicPhotos).where(inArray(forumTopicPhotos.mediaId, input.photoMediaIds));
    if (owned.length !== input.photoMediaIds.length || used.length > 0) {
      throw new ApiError(400, 'validation_error', 'Не получилось найти загруженные фото. Выберите их ещё раз', 'media.uploadedManyNotFound');
    }
  }
  const row = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(forumTopics)
      .values({
        authorProfileId: me.profileId,
        category: input.category,
        title: input.title,
        text: input.text,
        isQuestion: input.isQuestion,
        createdAt: new Date(),
      })
      .returning();
    if (input.photoMediaIds.length > 0) {
      await tx.insert(forumTopicPhotos).values(
        input.photoMediaIds.map((mediaId, index) => ({
          topicId: created!.id,
          mediaId,
          position: index + 1,
        })),
      );
    }
    return created!;
  });
  return (await toTopics(db, [row], { profileId: me.profileId, isAdmin: false }))[0]!;
}

export async function deleteTopic(deps: MediaDeps, viewer: Viewer, topicId: string): Promise<void> {
  // Чужая скрытая тема — «такой темы нет», а не «нельзя»: так не узнать, что она существует
  const row = viewer.isAdmin ? await topicRow(deps.db, topicId) : await visibleTopicRow(deps.db, topicId, viewer.profileId);
  if (!viewer.isAdmin && row.authorProfileId !== viewer.profileId) throw new ApiError(403, 'forbidden', 'Удалить можно только свою тему', 'forum.deleteOnlyOwnTopic');
  const photos = await deps.db.select({ mediaId: forumTopicPhotos.mediaId }).from(forumTopicPhotos).where(eq(forumTopicPhotos.topicId, topicId));
  // Сообщения и все лайки уходят вместе с темой (каскадом в базе)
  await deps.db.delete(forumTopics).where(eq(forumTopics.id, topicId));
  await removeNotificationsFor(deps.db, [topicId]);
  for (const photo of photos) await deleteMedia(deps, photo.mediaId);
}

export async function addMessage(db: Db, me: ProfileRef, topicId: string, input: z.output<typeof createForumMessageRequestSchema>): Promise<ForumMessage> {
  const topic = await visibleTopicRow(db, topicId, me.profileId);
  if (input.parentId !== null) {
    const parent = await messageRow(db, input.parentId);
    // Цитировать сообщение человека, с которым у меня блокировка, нельзя — для меня его текста нет
    if (parent.topicId !== topicId || (await isBlockedEitherWay(db, me.profileId, parent.authorProfileId))) throw messageNotFound();
  }
  const [row] = await db
    .insert(forumMessages)
    .values({
      topicId,
      authorProfileId: me.profileId,
      parentId: input.parentId,
      text: input.text,
      createdAt: new Date(),
    })
    .returning();
  await notifySafely(db, { type: 'forum_reply', recipientProfileId: topic.authorProfileId, actorProfileId: me.profileId, targetId: topicId, subId: row!.id, preview: input.text });
  return (
    await toMessages(db, [row!], topic.authorProfileId, {
      profileId: me.profileId,
      isAdmin: false,
    })
  )[0]!;
}

export async function deleteMessage(db: Db, viewer: Viewer, messageId: string): Promise<void> {
  const message = await messageRow(db, messageId);
  if (!viewer.isAdmin && (await messageHidden(db, message, viewer.profileId))) throw messageNotFound();
  const topic = await topicRow(db, message.topicId);
  // Удалить может автор сообщения, автор темы и админ
  if (!viewer.isAdmin && message.authorProfileId !== viewer.profileId && topic.authorProfileId !== viewer.profileId) {
    throw new ApiError(403, 'forbidden', 'Это сообщение удалить нельзя', 'forum.cannotDeleteMessage');
  }
  await db.delete(forumMessages).where(eq(forumMessages.id, messageId));
  await removeNotificationsFor(db, [messageId]);
}

// Лучший ответ отмечает только автор вопроса; null — снять отметку
export async function setBestMessage(db: Db, me: ProfileRef, topicId: string, messageId: string | null): Promise<void> {
  const topic = await visibleTopicRow(db, topicId, me.profileId);
  if (topic.authorProfileId !== me.profileId || !topic.isQuestion) throw new ApiError(403, 'forbidden', 'Лучший ответ отмечает автор вопроса', 'forum.bestAnswerAuthorOnly');
  if (messageId !== null) {
    const message = await messageRow(db, messageId);
    // Сообщение человека, с которым у меня блокировка, лучшим не отметить
    if (message.topicId !== topicId || (await isBlockedEitherWay(db, me.profileId, message.authorProfileId))) throw messageNotFound();
  }
  await db.transaction(async (tx) => {
    await tx.update(forumMessages).set({ isBest: false }).where(eq(forumMessages.topicId, topicId));
    if (messageId !== null) await tx.update(forumMessages).set({ isBest: true }).where(eq(forumMessages.id, messageId));
  });
  if (messageId !== null) {
    const message = await messageRow(db, messageId);
    await notifySafely(db, { type: 'forum_best_answer', recipientProfileId: message.authorProfileId, actorProfileId: me.profileId, targetId: topicId, subId: messageId, preview: message.text });
  }
}

// Скрытая запись: снять свой лайк можно, но настоящего числа лайков не отдаём
const HIDDEN_LIKES: LikeResponse = { likeCount: 0, likedByMe: false };

export async function setTopicLike(db: Db, me: ProfileRef, topicId: string, liked: boolean): Promise<LikeResponse> {
  const topic = await topicRow(db, topicId);
  if (!liked) {
    await db.delete(forumTopicLikes).where(and(eq(forumTopicLikes.topicId, topicId), eq(forumTopicLikes.profileId, me.profileId)));
    if (await isBlockedEitherWay(db, me.profileId, topic.authorProfileId)) return HIDDEN_LIKES;
  } else {
    // Лайк ставится под замком пары «я — автор темы»: одновременно с блокировкой он не проскочит
    await unlessBlocked(db, me.profileId, topic.authorProfileId, topicNotFound, (tx) =>
      tx.insert(forumTopicLikes).values({ topicId, profileId: me.profileId, createdAt: new Date() }).onConflictDoNothing(),
    );
    await notifySafely(db, { type: 'forum_like', recipientProfileId: topic.authorProfileId, actorProfileId: me.profileId, targetId: topicId, preview: topic.title });
  }
  const [total] = await db.select({ count }).from(forumTopicLikes).where(eq(forumTopicLikes.topicId, topicId));
  return { likeCount: total?.count ?? 0, likedByMe: liked };
}

export async function setMessageLike(db: Db, me: ProfileRef, messageId: string, liked: boolean): Promise<LikeResponse> {
  const message = await messageRow(db, messageId);
  const topic = await topicRow(db, message.topicId);
  if (!liked) {
    await db.delete(forumMessageLikes).where(and(eq(forumMessageLikes.messageId, messageId), eq(forumMessageLikes.profileId, me.profileId)));
    if ((await messageHidden(db, message, me.profileId)) || (await hasBlocked(db, me.profileId, message.authorProfileId))) return HIDDEN_LIKES;
  } else {
    // Нельзя лайкнуть сообщение человека, с которым у меня блокировка, и сообщение в его теме
    if (await isBlockedEitherWay(db, me.profileId, topic.authorProfileId)) throw messageNotFound();
    await unlessBlocked(db, me.profileId, message.authorProfileId, messageNotFound, (tx) =>
      tx.insert(forumMessageLikes).values({ messageId, profileId: me.profileId, createdAt: new Date() }).onConflictDoNothing(),
    );
    await notifySafely(db, { type: 'forum_like', recipientProfileId: message.authorProfileId, actorProfileId: me.profileId, targetId: message.topicId, subId: messageId, preview: message.text });
  }
  const [total] = await db.select({ count }).from(forumMessageLikes).where(eq(forumMessageLikes.messageId, messageId));
  return { likeCount: total?.count ?? 0, likedByMe: liked };
}
