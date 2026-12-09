// МОДУЛЬ «Форум»: темы, сообщения, вложения, лайки, лучший ответ, таймер темы.
// Таймер: тема открыта до closes_at (потом писать, лайкать и отмечать лучший ответ нельзя, читать можно),
// а после deletes_at её удаляет фоновая уборка вместе с файлами (purgeExpiredForumTopics). До уборки такая тема уже «не найдена».

import { randomUUID } from 'node:crypto';
import {
  FORUM_DEV_LIFETIME,
  FORUM_FILE_MAX_BYTES,
  FORUM_MAX_OPEN_MS,
  FORUM_MESSAGES_LIMIT,
  MESSAGE_FILE_TYPES,
  forumGraceMs,
  forumLifetimeMs,
  type ForumAttachment,
  type ForumLifetime,
  type UploadForumFileResponse,
  FORUM_TOPICS_LIMIT,
  mediaPath,
  type createForumMessageRequestSchema,
  type createForumTopicRequestSchema,
  type ForumMessage,
  type ForumThread,
  type ForumTopic,
  type LikeResponse,
} from '@app/shared';
import { and, asc, desc, eq, gt, inArray, lte, sql } from 'drizzle-orm';
import type { z } from 'zod';
import { blockSidesOf, hasBlocked, isBlockedEitherWay, notBlockedBy, notBlockedWith, onBlock, unlessBlocked } from '../../core/blocks/service';
import { notifySafely, removeNotificationsFor } from '../../core/notifications/service';
import { forbidden, getAccountStanding, requireNotBanned } from '../../core/account';
import { fileContentReport } from '../../core/reports/service';
import { ApiError, unauthorized, validationError } from '../../core/errors';
import { cleanFileName, matchesType, nameForType } from '../../core/media/files';
import { perMinuteLimit } from '../../core/rateLimit';
import { deleteMedia, type MediaDeps } from '../../core/media/service';
import { loadAuthors, type ProfileRef } from '../../core/profile/service';
import type { Db, Tx } from '../../db/client';
import { forumMessageAttachments, forumMessageLikes, forumMessages, forumTopicLikes, forumTopicPhotos, forumTopics, mediaFiles } from '../../db/schema';

type TopicRow = typeof forumTopics.$inferSelect;
type MessageRow = typeof forumMessages.$inferSelect;
// Кто смотрит: профиль (если заполнен) и админ ли он — админ может удалить любую запись
export type Viewer = { profileId: string | null; isAdmin: boolean };

const count = sql<number>`count(*)::int`;
const topicNotFound = () => new ApiError(404, 'not_found', 'Такой темы нет', 'forum.topicNotFound');
const messageNotFound = () => new ApiError(404, 'not_found', 'Такого сообщения нет', 'forum.messageNotFound');
const topicClosed = () => new ApiError(409, 'forum_topic_closed', 'Тема закрыта: писать в неё больше нельзя', 'forum.topicClosed');

const fileLimit = perMinuteLimit(20);
const messageLimit = perMinuteLimit(30);

export const isClosed = (topic: Pick<TopicRow, 'closesAt'>, now: Date = new Date()): boolean => topic.closesAt.getTime() <= now.getTime();

// Тема, у которой вышел срок удаления, уже «не найдена», даже если уборка до неё ещё не дошла
async function topicRow(db: Db, topicId: string): Promise<TopicRow> {
  const [row] = await db.select().from(forumTopics).where(eq(forumTopics.id, topicId));
  if (!row || row.deletesAt.getTime() <= Date.now()) throw topicNotFound();
  return row;
}

// В закрытую тему писать нельзя — проверяет сервер, а не только экран
function requireOpen(topic: TopicRow): void {
  if (isClosed(topic, new Date())) throw topicClosed();
}

// Даты таймера: закрытие через выбранный срок, удаление — ещё через 3 дня (при разработке '2m' — через 2 и 3 минуты)
export function timerFrom(start: Date, lifetime: ForumLifetime): { closesAt: Date; deletesAt: Date } {
  const closesAt = new Date(start.getTime() + forumLifetimeMs(lifetime));
  return { closesAt, deletesAt: new Date(closesAt.getTime() + forumGraceMs(lifetime)) };
}

// '2m' принимается только при разработке (тестовые аккаунты включены)
function checkLifetime(lifetime: ForumLifetime, allowDev: boolean): void {
  if (lifetime === FORUM_DEV_LIFETIME && !allowDev) throw validationError();
}

// Тема, которую смотрящему можно видеть: тема человека, с которым у него блокировка, — «такой темы нет»
async function visibleTopicRow(db: Db, topicId: string, viewerProfileId: string | null): Promise<TopicRow> {
  const row = await topicRow(db, topicId);
  if (await isBlockedEitherWay(db, viewerProfileId, row.authorProfileId)) throw topicNotFound();
  return row;
}

// Видна ли тема смотрящему (для живого соединения): не удалена и нет блокировки с автором
export async function topicAuthorFor(db: Db, topicId: string, viewer: Viewer): Promise<string> {
  return (viewer.isAdmin ? await topicRow(db, topicId) : await visibleTopicRow(db, topicId, viewer.profileId)).authorProfileId;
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
    closesAt: row.closesAt.toISOString(),
    deletesAt: row.deletesAt.toISOString(),
    closed: isClosed(row),
    canDelete: viewer.isAdmin || row.authorProfileId === viewer.profileId,
    canExtend: viewer.isAdmin || row.authorProfileId === viewer.profileId,
  }));
}

// Вложения сообщений по порядку; адреса фото — обычные, файлы скачиваются отдельным запросом
async function attachmentsOf(db: Db, messageIds: string[]): Promise<Map<string, ForumAttachment[]>> {
  const result = new Map<string, ForumAttachment[]>();
  if (messageIds.length === 0) return result;
  const rows = await db
    .select({ messageId: forumMessageAttachments.messageId, kind: forumMessageAttachments.kind, fileName: forumMessageAttachments.fileName, mediaId: mediaFiles.id, width: mediaFiles.width, height: mediaFiles.height, bytes: mediaFiles.bytes, mime: mediaFiles.mime })
    .from(forumMessageAttachments)
    .innerJoin(mediaFiles, eq(mediaFiles.id, forumMessageAttachments.mediaId))
    .where(inArray(forumMessageAttachments.messageId, messageIds))
    .orderBy(asc(forumMessageAttachments.position));
  for (const row of rows) {
    const item: ForumAttachment =
      row.kind === 'photo'
        ? { kind: 'photo', url: mediaPath(row.mediaId), width: row.width, height: row.height }
        : { kind: 'file', fileId: row.mediaId, name: row.fileName ?? 'file', size: row.bytes, mime: row.mime };
    result.set(row.messageId, [...(result.get(row.messageId) ?? []), item]);
  }
  return result;
}

async function toMessages(db: Db, all: MessageRow[], topicAuthorId: string, viewer: Viewer): Promise<ForumMessage[]> {
  const sides = await blockSidesOf(db, viewer.profileId);
  // Сообщения того, кто заблокировал смотрящего, для смотрящего не существуют — как удалённые
  const rows = all.filter((row) => !sides.againstMe.has(row.authorProfileId));
  if (rows.length === 0) return [];
  const ids = rows.map((row) => row.id);
  const parentIds = [...new Set(rows.flatMap((row) => (row.parentId ? [row.parentId] : [])))];
  const [authors, likes, mine, parents, attachments] = await Promise.all([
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
    attachmentsOf(db, ids),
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
      attachments: fromBlocked ? [] : (attachments.get(row.id) ?? []),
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
    .where(and(notBlockedWith(forumTopics.authorProfileId, viewer.profileId), gt(forumTopics.deletesAt, new Date())))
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

// Создавать темы могут подтверждённые студенты, преподаватели и админ (проверяет routes.ts — canCreateTopic)
export async function createTopic(db: Db, me: ProfileRef, accountId: string, input: z.output<typeof createForumTopicRequestSchema>, allowDevLifetime = false): Promise<ForumTopic> {
  checkLifetime(input.lifetime, allowDevLifetime);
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
  const now = new Date();
  const row = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(forumTopics)
      .values({
        authorProfileId: me.profileId,
        category: input.category,
        title: input.title,
        text: input.text,
        isQuestion: input.isQuestion,
        createdAt: now,
        ...timerFrom(now, input.lifetime),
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

export async function deleteTopic(deps: MediaDeps, viewer: Viewer, topicId: string): Promise<string> {
  // Чужая скрытая тема — «такой темы нет», а не «нельзя»: так не узнать, что она существует
  const row = viewer.isAdmin ? await topicRow(deps.db, topicId) : await visibleTopicRow(deps.db, topicId, viewer.profileId);
  if (!viewer.isAdmin && row.authorProfileId !== viewer.profileId) throw new ApiError(403, 'forbidden', 'Удалить можно только свою тему', 'forum.deleteOnlyOwnTopic');
  await removeTopic(deps, row.id);
  return row.id;
}

// Удалить тему совсем: строки уходят каскадом (сообщения, вложения, лайки — значит, и из «Мне нравится»),
// файлы фото и вложений стираются с диска, уведомления о теме убираются
async function removeTopic(deps: MediaDeps, topicId: string): Promise<void> {
  const photos = await deps.db.select({ mediaId: forumTopicPhotos.mediaId }).from(forumTopicPhotos).where(eq(forumTopicPhotos.topicId, topicId));
  const files = await deps.db
    .select({ mediaId: forumMessageAttachments.mediaId })
    .from(forumMessageAttachments)
    .innerJoin(forumMessages, eq(forumMessages.id, forumMessageAttachments.messageId))
    .where(eq(forumMessages.topicId, topicId));
  await deps.db.delete(forumTopics).where(eq(forumTopics.id, topicId));
  await removeNotificationsFor(deps.db, [topicId]);
  for (const item of [...photos, ...files]) await deleteMedia(deps, item.mediaId);
}

// Фоновая уборка: темы, у которых прошёл срок удаления (через 3 дня после закрытия). Возвращает удалённые темы
export async function purgeExpiredForumTopics(deps: MediaDeps, now: Date): Promise<string[]> {
  const expired = await deps.db.select({ id: forumTopics.id }).from(forumTopics).where(lte(forumTopics.deletesAt, now));
  for (const row of expired) await removeTopic(deps, row.id);
  return expired.map((row) => row.id);
}

// Продлить таймер: автор темы или админ, пока тема не удалена (закрытая снова открывается).
// Новый срок считается от момента закрытия (или от сейчас, если уже закрыта), но не дальше 30 дней от сегодня
export async function extendTopic(db: Db, viewer: Viewer, topicId: string, lifetime: ForumLifetime, allowDevLifetime = false): Promise<ForumTopic> {
  checkLifetime(lifetime, allowDevLifetime);
  const row = viewer.isAdmin ? await topicRow(db, topicId) : await visibleTopicRow(db, topicId, viewer.profileId);
  if (!viewer.isAdmin && row.authorProfileId !== viewer.profileId) throw new ApiError(403, 'forbidden', 'Продлить может только автор темы', 'forum.extendOnlyOwn');
  const now = new Date();
  const from = new Date(Math.max(row.closesAt.getTime(), now.getTime()));
  const wanted = from.getTime() + forumLifetimeMs(lifetime);
  const closesAt = new Date(lifetime === FORUM_DEV_LIFETIME ? wanted : Math.min(wanted, now.getTime() + FORUM_MAX_OPEN_MS));
  const deletesAt = new Date(closesAt.getTime() + forumGraceMs(lifetime));
  const [updated] = await db.update(forumTopics).set({ closesAt, deletesAt }).where(eq(forumTopics.id, topicId)).returning();
  return (await toTopics(db, [updated!], viewer))[0]!;
}

// Новое сообщение. Вернёт само сообщение и автора темы (для живой рассылки)
export async function addMessage(
  db: Db,
  me: ProfileRef,
  accountId: string,
  topicId: string,
  input: z.output<typeof createForumMessageRequestSchema>,
): Promise<{ message: ForumMessage; topicAuthorId: string }> {
  const topic = await visibleTopicRow(db, topicId, me.profileId);
  requireOpen(topic);
  messageLimit(me.profileId);
  if (input.parentId !== null) {
    const parent = await messageRow(db, input.parentId);
    // Цитировать сообщение человека, с которым у меня блокировка, нельзя — для меня его текста нет
    if (parent.topicId !== topicId || (await isBlockedEitherWay(db, me.profileId, parent.authorProfileId))) throw messageNotFound();
  }
  const media = await checkAttachments(db, accountId, input.attachments);
  const row = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(forumMessages)
      .values({
        topicId,
        authorProfileId: me.profileId,
        parentId: input.parentId,
        text: input.text,
        createdAt: new Date(),
      })
      .returning();
    if (input.attachments.length > 0) {
      await tx.insert(forumMessageAttachments).values(
        input.attachments.map((ref, index) => ({
          messageId: created!.id,
          mediaId: ref.id,
          kind: ref.kind,
          fileName: ref.kind === 'file' ? nameForType(cleanFileName(ref.name), media.get(ref.id) ?? '') : null,
          position: index + 1,
        })),
      );
    }
    return created!;
  });
  const preview = input.text || (input.attachments.some((item) => item.kind === 'file') ? 'Файл' : 'Фото');
  await notifySafely(db, { type: 'forum_reply', recipientProfileId: topic.authorProfileId, actorProfileId: me.profileId, targetId: topicId, subId: row.id, preview });
  const [message] = await toMessages(db, [row], topic.authorProfileId, { profileId: me.profileId, isAdmin: false });
  return { message: message!, topicAuthorId: topic.authorProfileId };
}

// Прикрепить можно только свои загрузки нужного вида (фото — purpose=forum, файл — forum_file), ещё нигде не использованные.
// Возвращает настоящий тип каждого файла (для расширения имени)
async function checkAttachments(db: Db, accountId: string, refs: { kind: 'photo' | 'file'; id: string }[]): Promise<Map<string, string>> {
  if (refs.length === 0) return new Map();
  const ids = refs.map((ref) => ref.id);
  const owned = await db
    .select({ id: mediaFiles.id, purpose: mediaFiles.purpose, mime: mediaFiles.mime })
    .from(mediaFiles)
    .where(and(inArray(mediaFiles.id, ids), eq(mediaFiles.ownerAccountId, accountId)));
  const used = await db.select({ id: forumMessageAttachments.mediaId }).from(forumMessageAttachments).where(inArray(forumMessageAttachments.mediaId, ids));
  const usedAsPhoto = await db.select({ id: forumTopicPhotos.mediaId }).from(forumTopicPhotos).where(inArray(forumTopicPhotos.mediaId, ids));
  const ok = refs.every((ref) => owned.some((file) => file.id === ref.id && file.purpose === (ref.kind === 'photo' ? 'forum' : 'forum_file')));
  if (!ok || used.length > 0 || usedAsPhoto.length > 0) {
    throw new ApiError(400, 'media_invalid', 'Вложение не найдено. Прикрепите его ещё раз', 'forum.attachmentInvalid');
  }
  return new Map(owned.map((file) => [file.id, file.mime]));
}

// Файл по скрепке: тело — сами байты, тип — по заголовку и проверяется по содержимому, не больше 10 МБ
export async function uploadForumFile(deps: MediaDeps, accountId: string, body: unknown, declaredType: string | undefined, rawName: string | undefined): Promise<UploadForumFileResponse> {
  const account = await getAccountStanding(deps.db, accountId);
  if (!account) throw unauthorized();
  if (account.role === 'guest') throw forbidden();
  requireNotBanned(account, new Date());
  fileLimit(accountId);
  const invalid = () => new ApiError(415, 'media_invalid', 'Такой тип файла не подходит', 'forum.fileType');
  if (!Buffer.isBuffer(body) || body.length === 0) throw invalid();
  if (body.length > FORUM_FILE_MAX_BYTES) throw new ApiError(413, 'media_too_large', 'Файл больше 10 МБ', 'forum.fileTooLarge');
  const mime = (declaredType ?? '').split(';')[0]!.trim().toLowerCase();
  if (!(MESSAGE_FILE_TYPES as readonly string[]).includes(mime) || !matchesType(body, mime)) throw invalid();
  let name: string;
  try {
    name = cleanFileName(rawName ? decodeURIComponent(rawName) : undefined);
  } catch {
    name = cleanFileName(rawName);
  }
  const id = randomUUID();
  await deps.media.put(`${id}.bin`, body);
  await deps.db.insert(mediaFiles).values({ id, ownerAccountId: accountId, purpose: 'forum_file', storageKey: `${id}.bin`, mime, width: 0, height: 0, bytes: body.length, createdAt: new Date() });
  return { fileId: id, name: nameForType(name, mime), size: body.length, mime };
}

// Скачать файл: только вошедший, кто видит тему и само сообщение
export async function readForumFile(deps: MediaDeps, viewer: Viewer, fileId: string): Promise<{ data: Buffer; mime: string; name: string }> {
  const [row] = await deps.db
    .select({ messageId: forumMessageAttachments.messageId, fileName: forumMessageAttachments.fileName, storageKey: mediaFiles.storageKey, mime: mediaFiles.mime })
    .from(forumMessageAttachments)
    .innerJoin(mediaFiles, eq(mediaFiles.id, forumMessageAttachments.mediaId))
    .where(and(eq(forumMessageAttachments.mediaId, fileId), eq(forumMessageAttachments.kind, 'file')));
  if (!row) throw new ApiError(404, 'not_found', 'Файл не найден', 'forum.fileNotFound');
  const message = await messageRow(deps.db, row.messageId);
  if (await messageHidden(deps.db, message, viewer.profileId)) throw new ApiError(404, 'not_found', 'Файл не найден', 'forum.fileNotFound');
  if (viewer.profileId !== null && (await hasBlocked(deps.db, viewer.profileId, message.authorProfileId))) throw new ApiError(404, 'not_found', 'Файл не найден', 'forum.fileNotFound');
  const data = await deps.media.get(row.storageKey);
  if (!data) throw new ApiError(404, 'not_found', 'Файл не найден', 'forum.fileNotFound');
  return { data, mime: row.mime, name: row.fileName ?? 'file' };
}

// Удалить сообщение (вместе с файлами вложений). Вернёт тему — для живой рассылки
export async function deleteMessage(deps: MediaDeps, viewer: Viewer, messageId: string): Promise<string> {
  const { db } = deps;
  const message = await messageRow(db, messageId);
  if (!viewer.isAdmin && (await messageHidden(db, message, viewer.profileId))) throw messageNotFound();
  const topic = await topicRow(db, message.topicId);
  // Удалить может автор сообщения, автор темы и админ
  if (!viewer.isAdmin && message.authorProfileId !== viewer.profileId && topic.authorProfileId !== viewer.profileId) {
    throw new ApiError(403, 'forbidden', 'Это сообщение удалить нельзя', 'forum.cannotDeleteMessage');
  }
  const files = await db.select({ mediaId: forumMessageAttachments.mediaId }).from(forumMessageAttachments).where(eq(forumMessageAttachments.messageId, messageId));
  await db.delete(forumMessages).where(eq(forumMessages.id, messageId));
  await removeNotificationsFor(db, [messageId]);
  for (const file of files) await deleteMedia(deps, file.mediaId);
  return message.topicId;
}

// Лучший ответ отмечает только автор вопроса; null — снять отметку
export async function setBestMessage(db: Db, me: ProfileRef, topicId: string, messageId: string | null): Promise<void> {
  const topic = await visibleTopicRow(db, topicId, me.profileId);
  if (topic.authorProfileId !== me.profileId || !topic.isQuestion) throw new ApiError(403, 'forbidden', 'Лучший ответ отмечает автор вопроса', 'forum.bestAnswerAuthorOnly');
  requireOpen(topic);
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
    requireOpen(topic);
    // Лайк ставится под замком пары «я — автор темы»: одновременно с блокировкой он не проскочит
    await unlessBlocked(db, me.profileId, topic.authorProfileId, topicNotFound, (tx) =>
      tx.insert(forumTopicLikes).values({ topicId, profileId: me.profileId, createdAt: new Date() }).onConflictDoNothing(),
    );
    await notifySafely(db, { type: 'forum_like', recipientProfileId: topic.authorProfileId, actorProfileId: me.profileId, targetId: topicId, preview: topic.title });
  }
  const [total] = await db.select({ count }).from(forumTopicLikes).where(eq(forumTopicLikes.topicId, topicId));
  return { likeCount: total?.count ?? 0, likedByMe: liked };
}

// Жалобы на тему и сообщение: только на видимое и чужое. Повторная от того же человека не дублируется
type ReportInput = { reason: string; details?: string | undefined };
const selfReport = () => new ApiError(400, 'validation_error', 'На себя пожаловаться нельзя', 'reports.self');

export async function reportTopic(db: Db, me: ProfileRef, topicId: string, input: ReportInput): Promise<void> {
  const topic = await visibleTopicRow(db, topicId, me.profileId);
  if (topic.authorProfileId === me.profileId) throw selfReport();
  await fileContentReport(db, { reporterProfileId: me.profileId, targetType: 'forum_topic', targetId: topicId, targetAuthorProfileId: topic.authorProfileId, ...input });
}

export async function reportMessage(db: Db, me: ProfileRef, messageId: string, input: ReportInput): Promise<void> {
  const message = await messageRow(db, messageId);
  if (await messageHidden(db, message, me.profileId)) throw messageNotFound();
  if (message.authorProfileId === me.profileId) throw selfReport();
  await fileContentReport(db, { reporterProfileId: me.profileId, targetType: 'forum_message', targetId: messageId, targetAuthorProfileId: message.authorProfileId, ...input });
}

export async function setMessageLike(db: Db, me: ProfileRef, messageId: string, liked: boolean): Promise<LikeResponse> {
  const message = await messageRow(db, messageId);
  const topic = await topicRow(db, message.topicId);
  if (!liked) {
    await db.delete(forumMessageLikes).where(and(eq(forumMessageLikes.messageId, messageId), eq(forumMessageLikes.profileId, me.profileId)));
    if ((await messageHidden(db, message, me.profileId)) || (await hasBlocked(db, me.profileId, message.authorProfileId))) return HIDDEN_LIKES;
  } else {
    requireOpen(topic);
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
