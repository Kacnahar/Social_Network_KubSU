// МОДУЛЬ «Личные сообщения»: переписка один на один между людьми соцсети (студент, преподаватель; гость не пишет).
// Работает только с открытым профилем — ника комнат и personaId здесь нет (жёсткое правило 1).
// Тексты сообщений не пишутся в журнал. Как и «Мне нравится», модуль читает таблицы публикаций, Афиши и объявлений —
// только чтобы собрать карточку «поделился» (решение в docs/DECISIONS.md). Единственная запись в чужую таблицу —
// строка «написали» в ad_contacts, когда человек пишет автору с карточкой его объявления (статистика автора, T126).

import { randomUUID } from 'node:crypto';
import {
  CONVERSATIONS_PAGE_SIZE,
  MESSAGE_FILE_MAX_BYTES,
  MESSAGE_FILE_NAME_MAX,
  MESSAGE_FILE_TYPES,
  MESSAGE_MEDIA_PAGE_SIZE,
  MESSAGES_PAGE_SIZE,
  extractLinks,
  mediaPath,
  type CannotWriteReason,
  type Conversation,
  type ConversationsPage,
  type DirectMessage,
  type LastSeen,
  type MessageAttachment,
  type MessageMediaItem,
  type MessageMediaKind,
  type MessageMediaPage,
  type MessagePeer,
  type MessageReply,
  type MessagesPage,
  type ReactMessageRequest,
  type SendMessageInput,
  type ShareCard,
  type UploadMessageFileResponse,
} from '@app/shared';
import { and, asc, desc, eq, gt, inArray, isNotNull, lt, ne, or, sql, type SQL } from 'drizzle-orm';
import { z } from 'zod';
import type { Db, DbOrTx } from '../../db/client';
import { isUniqueViolation } from '../../db/client';
import {
  accounts,
  adContacts,
  adPhotos,
  ads,
  dmAttachments,
  dmConversations,
  dmHiddenMessages,
  dmMessages,
  dmParticipants,
  dmReactions,
  events,
  mediaFiles,
  postPhotos,
  posts,
  profiles,
} from '../../db/schema';
import { forbidden, getAccountStanding, requireNotBanned } from '../../core/account';
import { blockedIdsOf, hasBlocked, isBlockedEitherWay, userNotFound } from '../../core/blocks/service';
import { ApiError, unauthorized } from '../../core/errors';
import { areFriends, canSeeContent, friendshipOf, lastSeenFor } from '../../core/friends/service';
import type { MediaStorage } from '../../core/media/storage';
import { notifySafely } from '../../core/notifications/service';
import type { ProfileRef } from '../../core/profile/service';
import { perMinuteLimit } from '../../core/rateLimit';
import type { RealtimeBus } from '../../core/realtime/bus';

export type MessagesDeps = { db: Db; media: MediaStorage; bus: RealtimeBus; onError?: (error: unknown) => void };

// Каналы и ключи присутствия в общей прослойке рассылки
export const profileChannel = (profileId: string) => `dm:${profileId}`;
export const onlineKey = (profileId: string) => `online:${profileId}`;
export const viewingKey = (profileId: string, conversationId: string) => `view:${profileId}:${conversationId}`;

const notFound = () => new ApiError(404, 'not_found', 'Переписка не найдена', 'messages.notFound');
const messageNotFound = () => new ApiError(404, 'not_found', 'Сообщение не найдено', 'messages.messageNotFound');
const badRequest = () => new ApiError(400, 'validation_error', 'Некорректный запрос', 'common.badRequest');
const cannotWrite = (reason: CannotWriteReason) => {
  switch (reason) {
    case 'friends_only':
      return new ApiError(403, 'forbidden', 'Пользователь принимает сообщения только от друзей', 'messages.friendsOnly');
    case 'nobody':
      return new ApiError(403, 'forbidden', 'Пользователь ограничил, кто может ему писать', 'messages.nobody');
    case 'guest':
      return new ApiError(403, 'forbidden', 'Этому пользователю нельзя написать', 'messages.cannotWrite');
    default:
      return new ApiError(403, 'forbidden', 'Вы не можете написать этому пользователю', 'messages.cannotWrite');
  }
};

// Не больше 30 сообщений в минуту от одного человека
const sendLimit = perMinuteLimit(30);
const fileLimit = perMinuteLimit(20);

// ---------- Курсоры ----------

const cursorSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z_[0-9a-f-]{36}$/);
function decodeCursor(raw: string | undefined): { at: Date; id: string } | null {
  if (raw === undefined || raw === '') return null;
  const parsed = cursorSchema.safeParse(raw);
  if (!parsed.success) throw badRequest();
  const [iso, id] = parsed.data.split('_') as [string, string];
  return { at: new Date(iso), id };
}
const encodeCursor = (at: Date, id: string) => `${at.toISOString()}_${id}`;

// ---------- Переписка и участники ----------

const pairOf = (a: string, b: string): [string, string] => (a < b ? [a, b] : [b, a]);

type ConversationRow = typeof dmConversations.$inferSelect;
type ParticipantRow = typeof dmParticipants.$inferSelect;
type Opened = { conversation: ConversationRow; me: ParticipantRow; peerId: string };

// Моя переписка: чужую нельзя ни прочитать, ни узнать о ней («не найдено»)
export async function requireConversation(db: DbOrTx, me: string, conversationId: string): Promise<Opened> {
  const [row] = await db
    .select({ conversation: dmConversations, me: dmParticipants })
    .from(dmConversations)
    .innerJoin(dmParticipants, and(eq(dmParticipants.conversationId, dmConversations.id), eq(dmParticipants.profileId, me)))
    .where(eq(dmConversations.id, conversationId));
  if (!row) throw notFound();
  const peerId = row.conversation.profileLow === me ? row.conversation.profileHigh : row.conversation.profileLow;
  return { ...row, peerId };
}

// Видно ли мне сообщение: не скрыто мной и написано после моей «очистки»
const visibleTo = (me: string, clearedAt: Date | null): SQL =>
  and(
    clearedAt ? gt(dmMessages.createdAt, clearedAt) : undefined,
    sql`not exists (select 1 from ${dmHiddenMessages} h where h.message_id = ${dmMessages.id} and h.profile_id = ${me})`,
  )!;

// Почему нельзя написать (null — можно). Блокировка — в любую сторону, без уточнения какая.
// Настройка «Кто может писать мне» не мешает ответить тому, кто сам уже написал в эту переписку
export async function writeBlocker(db: DbOrTx, me: string, peerId: string, conversationId: string | null): Promise<CannotWriteReason | null> {
  const [peer] = await db
    .select({ policy: profiles.messagePolicy, role: accounts.role })
    .from(profiles)
    .innerJoin(accounts, eq(accounts.id, profiles.accountId))
    .where(eq(profiles.id, peerId));
  if (!peer || peer.role === 'guest') return 'guest';
  if (await isBlockedEitherWay(db, me, peerId)) return 'blocked';
  if (peer.policy === 'all') return null;
  if (conversationId) {
    const [wrote] = await db
      .select({ id: dmMessages.id })
      .from(dmMessages)
      .where(and(eq(dmMessages.conversationId, conversationId), eq(dmMessages.senderProfileId, peerId)))
      .limit(1);
    if (wrote) return null;
  }
  if (peer.policy === 'nobody') return 'nobody';
  return (await areFriends(db, me, peerId)) ? null : 'friends_only';
}

// Замок на пару людей до конца транзакции — тот же, что берёт блокировка (core/blocks, lockPair):
// проверка «можно ли писать» и запись идут одним куском, так сообщение не проскочит одновременно с блокировкой
async function lockPair(tx: DbOrTx, a: string, b: string): Promise<void> {
  const [low, high] = a < b ? [a, b] : [b, a];
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${low}), hashtext(${high}))`);
}

// ---------- Собеседник и статус ----------

type PeerRow = {
  profileId: string;
  displayName: string;
  avatarMediaId: string | null;
  role: MessagePeer['role'];
  username: string | null;
  lastSeenAt: Date | null;
  lastSeenPolicy: 'all' | 'friends' | 'nobody';
  showOnline: boolean;
};

async function loadPeers(db: DbOrTx, ids: string[]): Promise<Map<string, PeerRow>> {
  if (ids.length === 0) return new Map();
  const rows = await db
    .select({
      profileId: profiles.id,
      displayName: profiles.displayName,
      avatarMediaId: profiles.avatarMediaId,
      role: accounts.role,
      username: profiles.username,
      lastSeenAt: profiles.lastSeenAt,
      lastSeenPolicy: profiles.lastSeenPolicy,
      showOnline: profiles.showOnline,
    })
    .from(profiles)
    .innerJoin(accounts, eq(accounts.id, profiles.accountId))
    .where(inArray(profiles.id, [...new Set(ids)]));
  return new Map(rows.map((row) => [row.profileId, row]));
}

// Статус собеседника: правила «Кто видит, когда я в сети» (взаимно) и блокировка; «в сети» — пока открыто живое соединение
export async function peerLastSeen(deps: { db: DbOrTx; bus: RealtimeBus }, viewer: string, peer: PeerRow): Promise<LastSeen> {
  const { db, bus } = deps;
  if (await isBlockedEitherWay(db, viewer, peer.profileId)) return { state: 'recently', at: null };
  const [mine] = await db.select({ lastSeenPolicy: profiles.lastSeenPolicy }).from(profiles).where(eq(profiles.id, viewer));
  const relation = await friendshipOf(db, viewer, peer.profileId);
  const shown = lastSeenFor(peer, mine ?? null, relation, new Date());
  if (shown.state === 'recently') return shown;
  if (await bus.isPresent(onlineKey(peer.profileId))) return { state: 'online', at: null };
  return peer.lastSeenAt ? { state: 'at', at: peer.lastSeenAt.toISOString() } : { state: 'recently', at: null };
}

async function toPeer(deps: { db: DbOrTx; bus: RealtimeBus }, viewer: string, row: PeerRow): Promise<MessagePeer> {
  return {
    profileId: row.profileId,
    displayName: row.displayName,
    avatarUrl: row.avatarMediaId ? mediaPath(row.avatarMediaId) : null,
    role: row.role,
    username: row.username,
    lastSeen: await peerLastSeen(deps, viewer, row),
  };
}

// ---------- Представление сообщений ----------

type MessageRow = typeof dmMessages.$inferSelect;

const kindOf = (row: { text: string | null; gif: unknown; shareType: string | null }, attachments: MessageAttachment[]): MessageReply['kind'] => {
  if (row.text?.trim()) return 'text';
  if (attachments.some((item) => item.kind === 'photo')) return 'photo';
  if (attachments.length > 0) return 'file';
  if (row.gif) return 'gif';
  return row.shareType ? 'share' : 'text';
};

async function loadAttachments(db: DbOrTx, messageIds: string[]): Promise<Map<string, MessageAttachment[]>> {
  const result = new Map<string, MessageAttachment[]>();
  if (messageIds.length === 0) return result;
  const rows = await db
    .select({ messageId: dmAttachments.messageId, kind: dmAttachments.kind, fileName: dmAttachments.fileName, mediaId: mediaFiles.id, mime: mediaFiles.mime, width: mediaFiles.width, height: mediaFiles.height, bytes: mediaFiles.bytes })
    .from(dmAttachments)
    .innerJoin(mediaFiles, eq(mediaFiles.id, dmAttachments.mediaId))
    .where(inArray(dmAttachments.messageId, messageIds))
    .orderBy(asc(dmAttachments.position));
  for (const row of rows) {
    const item: MessageAttachment =
      row.kind === 'photo'
        ? { kind: 'photo', mediaId: row.mediaId, url: mediaPath(row.mediaId), width: row.width, height: row.height }
        : { kind: 'file', fileId: row.mediaId, name: row.fileName ?? 'file', size: row.bytes, mime: row.mime };
    result.set(row.messageId, [...(result.get(row.messageId) ?? []), item]);
  }
  return result;
}

// Карточки «поделился». Скрытое от смотрящего (закрытый аккаунт, блокировка) и удалённое — «недоступно»
async function loadShareCards(db: DbOrTx, viewer: string, rows: MessageRow[]): Promise<Map<string, ShareCard>> {
  const cards = new Map<string, ShareCard>();
  const ids = (type: string) => [...new Set(rows.filter((row) => row.shareType === type && row.shareId).map((row) => row.shareId!))];

  const postIds = ids('post');
  if (postIds.length > 0) {
    const found = await db
      .select({ id: posts.id, text: posts.text, authorId: posts.authorProfileId, authorName: profiles.displayName, authorAvatar: profiles.avatarMediaId })
      .from(posts)
      .innerJoin(profiles, eq(profiles.id, posts.authorProfileId))
      .where(inArray(posts.id, postIds));
    const photos = await db.select({ postId: postPhotos.postId, mediaId: postPhotos.mediaId }).from(postPhotos).where(and(inArray(postPhotos.postId, postIds), eq(postPhotos.position, 0)));
    const photoOf = new Map(photos.map((photo) => [photo.postId, photo.mediaId]));
    for (const id of postIds) {
      const post = found.find((item) => item.id === id);
      const visible = post ? await canSeeContent(db, viewer, post.authorId) : false;
      cards.set(
        `post:${id}`,
        post && visible
          ? { type: 'post', id, available: true, authorName: post.authorName, authorAvatarUrl: post.authorAvatar ? mediaPath(post.authorAvatar) : null, text: post.text.slice(0, 300) || null, photoUrl: photoOf.has(id) ? mediaPath(photoOf.get(id)!) : null }
          : { type: 'post', id, available: false, authorName: null, authorAvatarUrl: null, text: null, photoUrl: null },
      );
    }
  }

  const profileIds = ids('profile');
  if (profileIds.length > 0) {
    const found = await db
      .select({ id: profiles.id, displayName: profiles.displayName, avatar: profiles.avatarMediaId, username: profiles.username, role: accounts.role })
      .from(profiles)
      .innerJoin(accounts, eq(accounts.id, profiles.accountId))
      .where(inArray(profiles.id, profileIds));
    for (const id of profileIds) {
      const person = found.find((item) => item.id === id);
      // Тот, кто меня заблокировал, для меня «не найден»
      const visible = person ? !(await hasBlocked(db, id, viewer)) : false;
      cards.set(
        `profile:${id}`,
        person && visible
          ? { type: 'profile', id, available: true, displayName: person.displayName, avatarUrl: person.avatar ? mediaPath(person.avatar) : null, username: person.username, role: person.role }
          : { type: 'profile', id, available: false, displayName: null, avatarUrl: null, username: null, role: null },
      );
    }
  }

  const adIds = ids('ad');
  if (adIds.length > 0) {
    const found = await db.select({ id: ads.id, type: ads.type, title: ads.title, price: ads.price, authorId: ads.authorProfileId, expiresAt: ads.expiresAt }).from(ads).where(inArray(ads.id, adIds));
    const covers = await db.select({ adId: adPhotos.adId, mediaId: adPhotos.mediaId, position: adPhotos.position }).from(adPhotos).where(inArray(adPhotos.adId, adIds)).orderBy(asc(adPhotos.position));
    // Блокировки читаются один раз на всю страницу, а не по запросу на карточку
    const blocked = await blockedIdsOf(db, viewer);
    const now = new Date();
    for (const id of adIds) {
      const ad = found.find((item) => item.id === id);
      const visible = ad ? ad.authorId === viewer || (ad.expiresAt > now && !blocked.has(ad.authorId)) : false;
      const cover = covers.find((item) => item.adId === id);
      cards.set(
        `ad:${id}`,
        ad && visible
          ? { type: 'ad', id, available: true, adType: ad.type, title: ad.title, price: ad.price, photoUrl: cover ? mediaPath(cover.mediaId) : null }
          : { type: 'ad', id, available: false, adType: null, title: null, price: null, photoUrl: null },
      );
    }
  }

  const eventIds = ids('event');
  if (eventIds.length > 0) {
    const found = await db.select({ id: events.id, title: events.title, startsAt: events.startsAt, place: events.place }).from(events).where(inArray(events.id, eventIds));
    for (const id of eventIds) {
      const event = found.find((item) => item.id === id);
      cards.set(
        `event:${id}`,
        event
          ? { type: 'event', id, available: true, title: event.title, startsAt: event.startsAt.toISOString(), place: event.place }
          : { type: 'event', id, available: false, title: null, startsAt: null, place: null },
      );
    }
  }
  return cards;
}

// Сообщения глазами `viewer`: «моё», реакции, «прочитано» (по времени, до которого прочитал собеседник)
export async function viewMessages(db: DbOrTx, viewer: string, rows: MessageRow[], peerReadAt: Date | null): Promise<DirectMessage[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((row) => row.id);
  const replyIds = [...new Set(rows.map((row) => row.replyToId).filter((id): id is string => id !== null))];
  const replies = replyIds.length > 0 ? await db.select().from(dmMessages).where(inArray(dmMessages.id, replyIds)) : [];
  const attachments = await loadAttachments(db, [...ids, ...replies.map((row) => row.id)]);
  const reactions = await db.select({ messageId: dmReactions.messageId, profileId: dmReactions.profileId, emoji: dmReactions.emoji }).from(dmReactions).where(inArray(dmReactions.messageId, ids)).orderBy(asc(dmReactions.createdAt));
  const cards = await loadShareCards(db, viewer, rows);
  const senderIds = [...new Set(replies.map((row) => row.senderProfileId))];
  const names = senderIds.length > 0 ? await db.select({ id: profiles.id, displayName: profiles.displayName }).from(profiles).where(inArray(profiles.id, senderIds)) : [];
  const nameOf = new Map(names.map((row) => [row.id, row.displayName]));
  const hiddenReplies = new Set(
    replyIds.length > 0
      ? (await db.select({ id: dmHiddenMessages.messageId }).from(dmHiddenMessages).where(and(inArray(dmHiddenMessages.messageId, replyIds), eq(dmHiddenMessages.profileId, viewer)))).map((row) => row.id)
      : [],
  );

  return rows.map((row) => {
    const own = attachments.get(row.id) ?? [];
    const quoted = row.replyToId ? replies.find((item) => item.id === row.replyToId) : undefined;
    const quotedAttachments = quoted ? (attachments.get(quoted.id) ?? []) : [];
    const replyTo: MessageReply | null =
      quoted && !hiddenReplies.has(quoted.id)
        ? {
            messageId: quoted.id,
            mine: quoted.senderProfileId === viewer,
            senderName: nameOf.get(quoted.senderProfileId) ?? '',
            text: quoted.text?.trim() ? quoted.text.slice(0, 200) : null,
            kind: kindOf(quoted, quotedAttachments),
          }
        : null;
    const mine = row.senderProfileId === viewer;
    return {
      messageId: row.id,
      conversationId: row.conversationId,
      // Метку отправки видит только сам отправитель
      clientId: mine ? row.clientId : null,
      senderProfileId: row.senderProfileId,
      mine,
      text: row.text,
      attachments: own,
      gif: row.gif ?? null,
      share: row.shareType && row.shareId ? (cards.get(`${row.shareType}:${row.shareId}`) ?? null) : null,
      replyTo,
      forwardedFrom: row.forwardedFrom,
      reactions: reactions.filter((item) => item.messageId === row.id).map((item) => ({ emoji: item.emoji, mine: item.profileId === viewer })),
      read: mine && peerReadAt !== null && peerReadAt.getTime() >= row.createdAt.getTime(),
      editedAt: row.editedAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
    };
  });
}

async function peerParticipant(db: DbOrTx, conversationId: string, peerId: string): Promise<ParticipantRow | null> {
  const [row] = await db.select().from(dmParticipants).where(and(eq(dmParticipants.conversationId, conversationId), eq(dmParticipants.profileId, peerId)));
  return row ?? null;
}

// ---------- Список переписок ----------

const lastVisibleId = (me: string): SQL<string | null> =>
  sql<string | null>`(select m.id from ${dmMessages} m where m.conversation_id = ${dmConversations.id}
    and (${dmParticipants.clearedAt} is null or m.created_at > ${dmParticipants.clearedAt})
    and not exists (select 1 from ${dmHiddenMessages} h where h.message_id = m.id and h.profile_id = ${me})
    order by m.created_at desc, m.id desc limit 1)`;

const unreadOf = (me: string): SQL<number> =>
  sql<number>`(select count(*)::int from ${dmMessages} m where m.conversation_id = ${dmConversations.id}
    and m.sender_profile_id <> ${me}
    and (${dmParticipants.lastReadAt} is null or m.created_at > ${dmParticipants.lastReadAt})
    and (${dmParticipants.clearedAt} is null or m.created_at > ${dmParticipants.clearedAt})
    and not exists (select 1 from ${dmHiddenMessages} h where h.message_id = m.id and h.profile_id = ${me}))`;

async function summaries(deps: { db: DbOrTx; bus: RealtimeBus }, me: string, rows: { conversation: ConversationRow; participant: ParticipantRow; lastId: string | null; unread: number }[]): Promise<Conversation[]> {
  const { db } = deps;
  const peerIds = rows.map((row) => (row.conversation.profileLow === me ? row.conversation.profileHigh : row.conversation.profileLow));
  const peers = await loadPeers(db, peerIds);
  const lastIds = rows.map((row) => row.lastId).filter((id): id is string => id !== null);
  const lastRows = lastIds.length > 0 ? await db.select().from(dmMessages).where(inArray(dmMessages.id, lastIds)) : [];
  const peerParts = peerIds.length > 0 ? await db.select().from(dmParticipants).where(and(inArray(dmParticipants.conversationId, rows.map((row) => row.conversation.id)), ne(dmParticipants.profileId, me))) : [];
  const result: Conversation[] = [];
  for (const [index, row] of rows.entries()) {
    const peer = peers.get(peerIds[index]!);
    if (!peer) continue;
    const peerReadAt = peerParts.find((part) => part.conversationId === row.conversation.id)?.lastReadAt ?? null;
    const last = lastRows.find((item) => item.id === row.lastId);
    const [lastMessage] = last ? await viewMessages(db, me, [last], peerReadAt) : [];
    const reason = await writeBlocker(db, me, peer.profileId, row.conversation.id);
    result.push({
      conversationId: row.conversation.id,
      peer: await toPeer(deps, me, peer),
      lastMessage: lastMessage ?? null,
      unread: row.unread,
      muted: row.participant.muted,
      canWrite: reason === null,
      cannotWriteReason: reason,
      updatedAt: (row.conversation.lastMessageAt ?? row.conversation.createdAt).toISOString(),
    });
  }
  return result;
}

export async function listConversations(deps: { db: Db; bus: RealtimeBus }, me: string, before: string | undefined): Promise<ConversationsPage> {
  const { db } = deps;
  const cursor = decodeCursor(before);
  const lastId = lastVisibleId(me);
  const rows = await db
    .select({ conversation: dmConversations, participant: dmParticipants, lastId, unread: unreadOf(me) })
    .from(dmParticipants)
    .innerJoin(dmConversations, eq(dmConversations.id, dmParticipants.conversationId))
    .where(
      and(
        eq(dmParticipants.profileId, me),
        isNotNull(dmConversations.lastMessageAt),
        sql`${lastId} is not null`,
        cursor ? or(lt(dmConversations.lastMessageAt, cursor.at), and(eq(dmConversations.lastMessageAt, cursor.at), lt(dmConversations.id, cursor.id))) : undefined,
      ),
    )
    .orderBy(desc(dmConversations.lastMessageAt), desc(dmConversations.id))
    .limit(CONVERSATIONS_PAGE_SIZE + 1);
  const page = rows.slice(0, CONVERSATIONS_PAGE_SIZE);
  const last = page.at(-1);
  return {
    conversations: await summaries(deps, me, page),
    nextCursor: rows.length > CONVERSATIONS_PAGE_SIZE && last?.conversation.lastMessageAt ? encodeCursor(last.conversation.lastMessageAt, last.conversation.id) : null,
  };
}

export async function getConversation(deps: { db: Db; bus: RealtimeBus }, me: string, conversationId: string): Promise<Conversation> {
  const { db } = deps;
  const lastId = lastVisibleId(me);
  const [row] = await db
    .select({ conversation: dmConversations, participant: dmParticipants, lastId, unread: unreadOf(me) })
    .from(dmParticipants)
    .innerJoin(dmConversations, eq(dmConversations.id, dmParticipants.conversationId))
    .where(and(eq(dmParticipants.profileId, me), eq(dmConversations.id, conversationId)));
  if (!row) throw notFound();
  const [summary] = await summaries(deps, me, [row]);
  if (!summary) throw notFound();
  return summary;
}

// Сколько непрочитанных сообщений во всех переписках, кроме тех, что «без звука»
export async function unreadTotal(db: Db, me: string): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(dmMessages)
    .innerJoin(dmParticipants, and(eq(dmParticipants.conversationId, dmMessages.conversationId), eq(dmParticipants.profileId, me)))
    .where(
      and(
        eq(dmParticipants.muted, false),
        ne(dmMessages.senderProfileId, me),
        sql`(${dmParticipants.lastReadAt} is null or ${dmMessages.createdAt} > ${dmParticipants.lastReadAt})`,
        sql`(${dmParticipants.clearedAt} is null or ${dmMessages.createdAt} > ${dmParticipants.clearedAt})`,
        sql`not exists (select 1 from ${dmHiddenMessages} h where h.message_id = ${dmMessages.id} and h.profile_id = ${me})`,
      ),
    );
  return row?.count ?? 0;
}

// Открыть переписку с человеком (создаётся при первом открытии). Тот, кто меня заблокировал, — «не найден»
export async function openConversation(deps: { db: Db; bus: RealtimeBus }, me: string, peerId: string): Promise<Conversation> {
  const { db } = deps;
  if (me === peerId) throw new ApiError(400, 'validation_error', 'Нельзя написать самому себе', 'messages.self');
  const [peer] = await db.select({ role: accounts.role }).from(profiles).innerJoin(accounts, eq(accounts.id, profiles.accountId)).where(eq(profiles.id, peerId));
  if (!peer || peer.role === 'guest' || (await hasBlocked(db, peerId, me))) throw userNotFound();
  const [low, high] = pairOf(me, peerId);
  const now = new Date();
  await db.insert(dmConversations).values({ profileLow: low, profileHigh: high, createdAt: now }).onConflictDoNothing();
  const [conversation] = await db.select().from(dmConversations).where(and(eq(dmConversations.profileLow, low), eq(dmConversations.profileHigh, high)));
  if (!conversation) throw notFound();
  await db.insert(dmParticipants).values([{ conversationId: conversation.id, profileId: me }, { conversationId: conversation.id, profileId: peerId }]).onConflictDoNothing();
  return getConversation(deps, me, conversation.id);
}

// ---------- История ----------

export async function listMessages(db: Db, me: string, conversationId: string, before: string | undefined): Promise<MessagesPage> {
  const opened = await requireConversation(db, me, conversationId);
  const cursor = decodeCursor(before);
  const rows = await db
    .select()
    .from(dmMessages)
    .where(
      and(
        eq(dmMessages.conversationId, conversationId),
        visibleTo(me, opened.me.clearedAt),
        cursor ? or(lt(dmMessages.createdAt, cursor.at), and(eq(dmMessages.createdAt, cursor.at), lt(dmMessages.id, cursor.id))) : undefined,
      ),
    )
    .orderBy(desc(dmMessages.createdAt), desc(dmMessages.id))
    .limit(MESSAGES_PAGE_SIZE + 1);
  const page = rows.slice(0, MESSAGES_PAGE_SIZE);
  const oldest = page.at(-1);
  const peer = await peerParticipant(db, conversationId, opened.peerId);
  return {
    messages: await viewMessages(db, me, [...page].reverse(), peer?.lastReadAt ?? null),
    nextCursor: rows.length > MESSAGES_PAGE_SIZE && oldest ? encodeCursor(oldest.createdAt, oldest.id) : null,
  };
}

// ---------- Рассылка событий ----------

async function emit(bus: RealtimeBus, profileId: string, event: object): Promise<void> {
  await bus.publish(profileChannel(profileId), JSON.stringify(event));
}

// Новое или изменённое сообщение — каждому из двоих в его представлении
async function emitMessage(deps: MessagesDeps, type: 'message' | 'message_updated', row: MessageRow, a: string, b: string): Promise<void> {
  for (const [viewer, other] of [
    [a, b],
    [b, a],
  ] as const) {
    const part = await peerParticipant(deps.db, row.conversationId, other);
    const [view] = await viewMessages(deps.db, viewer, [row], part?.lastReadAt ?? null);
    if (view) await emit(deps.bus, viewer, { type, message: view });
  }
}

// ---------- Отправка ----------

const GIF_HOST = /^https:\/\/([a-z0-9-]+\.)*giphy\.com\//i;

function cleanFileName(raw: string | undefined): string {
  const base = (raw ?? '').split(/[\\/]/).pop() ?? '';
  // Без управляющих символов и «невидимых» знаков направления текста (ими маскируют расширение)
  const clean = base.replace(/[\u0000-\u001f\u007f‪-‮⁦-⁩]/g, '').trim().slice(0, MESSAGE_FILE_NAME_MAX);
  return clean || 'file';
}

// Расширение имени — по настоящему типу файла: текст с HTML внутри не сохранится как «invoice.html»
const TYPE_EXTENSIONS: Record<string, readonly string[]> = {
  'application/pdf': ['pdf'],
  'application/msword': ['doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx'],
  'application/vnd.ms-excel': ['xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['xlsx'],
  'application/vnd.ms-powerpoint': ['ppt'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['pptx'],
  'application/zip': ['zip'],
  'text/plain': ['txt'],
};
export function nameForType(name: string, mime: string): string {
  const allowed = TYPE_EXTENSIONS[mime];
  if (!allowed) return name;
  const dot = name.lastIndexOf('.');
  const extension = dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
  if (allowed.includes(extension)) return name;
  return `${(dot > 0 ? name.slice(0, dot) : name).slice(0, MESSAGE_FILE_NAME_MAX - 6)}.${allowed[0]}`;
}

// Объявление видно, пока не вышел срок (автору — всегда) и нет блокировки с автором в любую сторону
async function adVisibleTo(db: DbOrTx, viewer: string, ad: { authorId: string; expiresAt: Date }): Promise<boolean> {
  if (ad.authorId === viewer) return true;
  if (ad.expiresAt <= new Date()) return false;
  return !(await isBlockedEitherWay(db, viewer, ad.authorId));
}

async function checkShare(db: DbOrTx, me: string, share: { type: 'post' | 'profile' | 'event' | 'ad'; id: string }): Promise<void> {
  const missing = () => new ApiError(404, 'not_found', 'Не найдено', 'messages.shareNotFound');
  if (share.type === 'post') {
    const [post] = await db.select({ authorId: posts.authorProfileId }).from(posts).where(eq(posts.id, share.id));
    if (!post || !(await canSeeContent(db, me, post.authorId))) throw missing();
  } else if (share.type === 'profile') {
    const [person] = await db.select({ role: accounts.role }).from(profiles).innerJoin(accounts, eq(accounts.id, profiles.accountId)).where(eq(profiles.id, share.id));
    if (!person || person.role === 'guest' || (await hasBlocked(db, share.id, me))) throw missing();
  } else if (share.type === 'ad') {
    const [ad] = await db.select({ authorId: ads.authorProfileId, expiresAt: ads.expiresAt }).from(ads).where(eq(ads.id, share.id));
    if (!ad || !(await adVisibleTo(db, me, ad))) throw missing();
  } else {
    const [event] = await db.select({ id: events.id }).from(events).where(eq(events.id, share.id));
    if (!event) throw missing();
  }
}

export async function sendMessage(deps: MessagesDeps, me: ProfileRef, accountId: string, conversationId: string, input: SendMessageInput): Promise<DirectMessage> {
  const { db } = deps;
  sendLimit(me.profileId);
  const opened = await requireConversation(db, me.profileId, conversationId);

  // Повтор той же отправки (пропала связь) — то же сообщение
  const [repeat] = await db.select().from(dmMessages).where(and(eq(dmMessages.senderProfileId, me.profileId), eq(dmMessages.clientId, input.clientId)));
  if (repeat) {
    if (repeat.conversationId !== conversationId) throw badRequest();
    const peer = await peerParticipant(db, conversationId, opened.peerId);
    return (await viewMessages(db, me.profileId, [repeat], peer?.lastReadAt ?? null))[0]!;
  }

  const text = input.text?.trim() ? input.text.trim() : null;
  if (input.gif?.url && !GIF_HOST.test(input.gif.url)) throw badRequest();
  if (input.gif?.previewUrl && !GIF_HOST.test(input.gif.previewUrl)) throw badRequest();
  if ([input.gif, input.share, input.forwardOf].filter(Boolean).length > 1) throw badRequest();
  if (input.share) await checkShare(db, me.profileId, input.share);

  // Ответ — только на видимое мне сообщение этой же переписки
  if (input.replyToId) {
    const [quoted] = await db.select({ id: dmMessages.id }).from(dmMessages).where(and(eq(dmMessages.id, input.replyToId), eq(dmMessages.conversationId, conversationId), visibleTo(me.profileId, opened.me.clearedAt)));
    if (!quoted) throw messageNotFound();
  }

  // Вложения — только свои, только что загруженные для сообщений и ещё нигде не использованные
  const refs = input.attachments ?? [];
  const media = refs.length > 0 ? await db.select().from(mediaFiles).where(and(inArray(mediaFiles.id, refs.map((ref) => ref.id)), eq(mediaFiles.ownerAccountId, accountId))) : [];
  for (const ref of refs) {
    const file = media.find((item) => item.id === ref.id);
    if (!file || file.purpose !== (ref.kind === 'photo' ? 'message' : 'message_file')) throw new ApiError(400, 'media_invalid', 'Вложение не найдено', 'messages.attachmentInvalid');
  }
  if (new Set(refs.map((ref) => ref.id)).size !== refs.length) throw badRequest();

  // Пересылка: исходное сообщение из моей переписки и видимое мне
  let forward: { row: MessageRow; files: (typeof dmAttachments.$inferSelect & { media: typeof mediaFiles.$inferSelect })[]; from: string } | null = null;
  if (input.forwardOf) {
    const [source] = await db.select().from(dmMessages).where(eq(dmMessages.id, input.forwardOf));
    if (!source) throw messageNotFound();
    const sourceConv = await requireConversation(db, me.profileId, source.conversationId).catch(() => null);
    if (!sourceConv) throw messageNotFound();
    const [visible] = await db.select({ id: dmMessages.id }).from(dmMessages).where(and(eq(dmMessages.id, source.id), visibleTo(me.profileId, sourceConv.me.clearedAt)));
    if (!visible) throw messageNotFound();
    const files = await db.select().from(dmAttachments).innerJoin(mediaFiles, eq(mediaFiles.id, dmAttachments.mediaId)).where(eq(dmAttachments.messageId, source.id)).orderBy(asc(dmAttachments.position));
    const [author] = await db.select({ name: profiles.displayName }).from(profiles).where(eq(profiles.id, source.senderProfileId));
    forward = { row: source, files: files.map((item) => ({ ...item.dm_attachments, media: item.media_files })), from: source.forwardedFrom ?? author?.name ?? '' };
  }

  // Сначала — можно ли вообще писать (ещё раз проверим под замком при записи): иначе файлы копировались бы зря
  const early = await writeBlocker(db, me.profileId, opened.peerId, conversationId);
  if (early) throw cannotWrite(early);

  // Копии файлов пересылаемого сообщения: у каждого вложения свой файл (удаление одного не трогает другое)
  const copies: { mediaId: string; kind: 'photo' | 'file'; fileName: string | null; storageKey: string }[] = [];
  if (forward) {
    for (const file of forward.files) {
      const data = await deps.media.get(file.media.storageKey);
      if (!data) continue;
      const id = randomUUID();
      const extension = file.media.storageKey.split('.').pop() ?? 'bin';
      await deps.media.put(`${id}.${extension}`, data);
      await db.insert(mediaFiles).values({ ...file.media, id, ownerAccountId: accountId, storageKey: `${id}.${extension}`, createdAt: new Date() });
      copies.push({ mediaId: id, kind: file.kind, fileName: file.fileName, storageKey: `${id}.${extension}` });
    }
  }

  const now = new Date();
  let saved: MessageRow;
  try {
    saved = await db.transaction(async (tx) => {
      await lockPair(tx, me.profileId, opened.peerId);
      const reason = await writeBlocker(tx, me.profileId, opened.peerId, conversationId);
      if (reason) throw cannotWrite(reason);
      const [row] = await tx
        .insert(dmMessages)
        .values({
          conversationId,
          senderProfileId: me.profileId,
          clientId: input.clientId,
          text: forward ? forward.row.text : text,
          replyToId: input.replyToId ?? null,
          forwardedFrom: forward ? forward.from : null,
          gif: forward ? forward.row.gif : (input.gif ?? null),
          shareType: forward ? forward.row.shareType : (input.share?.type ?? null),
          shareId: forward ? forward.row.shareId : (input.share?.id ?? null),
          createdAt: now,
        })
        .returning();
      const attach = forward ? copies : refs.map((ref) => ({ mediaId: ref.id, kind: ref.kind, fileName: ref.kind === 'file' ? nameForType(cleanFileName(ref.name), media.find((item) => item.id === ref.id)?.mime ?? '') : null }));
      if (attach.length > 0) await tx.insert(dmAttachments).values(attach.map((item, position) => ({ messageId: row!.id, mediaId: item.mediaId, position, kind: item.kind, fileName: item.fileName })));
      // Пишут автору с карточкой его объявления — для статистики автора «написали» (один раз на человека)
      if (!forward && input.share?.type === 'ad') {
        const [ad] = await tx.select({ authorId: ads.authorProfileId }).from(ads).where(eq(ads.id, input.share.id));
        if (ad && ad.authorId === opened.peerId) await tx.insert(adContacts).values({ adId: input.share.id, profileId: me.profileId, createdAt: now }).onConflictDoNothing();
      }
      await tx.update(dmConversations).set({ lastMessageAt: now }).where(eq(dmConversations.id, conversationId));
      // Своё сообщение — значит, всё до него прочитано
      await tx.update(dmParticipants).set({ lastReadAt: now }).where(and(eq(dmParticipants.conversationId, conversationId), eq(dmParticipants.profileId, me.profileId)));
      return row!;
    });
  } catch (error) {
    // Копии файлов пересылки не пригодились
    for (const copy of copies) {
      await db.delete(mediaFiles).where(eq(mediaFiles.id, copy.mediaId));
      await deps.media.delete(copy.storageKey).catch(() => undefined);
    }
    if (isUniqueViolation(error)) throw badRequest();
    throw error;
  }

  void afterSend(deps, saved, me.profileId, opened.peerId).catch((error) => deps.onError?.(error));
  const peer = await peerParticipant(db, conversationId, opened.peerId);
  return (await viewMessages(db, me.profileId, [saved], peer?.lastReadAt ?? null))[0]!;
}

// После записи: события обоим, счётчик собеседнику и push — если переписка у него не открыта и не «без звука»
async function afterSend(deps: MessagesDeps, row: MessageRow, me: string, peerId: string): Promise<void> {
  await emitMessage(deps, 'message', row, me, peerId);
  await emit(deps.bus, peerId, { type: 'unread' });
  const peer = await peerParticipant(deps.db, row.conversationId, peerId);
  if (!peer || peer.muted) return;
  if (await deps.bus.isPresent(viewingKey(peerId, row.conversationId))) return;
  const [count] = await deps.db.select({ n: sql<number>`count(*)::int` }).from(dmAttachments).where(eq(dmAttachments.messageId, row.id));
  const preview = row.text?.trim() ? row.text : count && count.n > 0 ? 'Вложение' : row.gif ? 'GIF' : row.shareType ? 'Поделился записью' : null;
  await notifySafely(deps.db, { type: 'direct_message', recipientProfileId: peerId, actorProfileId: me, targetId: row.conversationId, preview }, deps.onError);
}

// ---------- Изменить, удалить, реакция ----------

async function requireMessage(db: DbOrTx, me: string, messageId: string): Promise<{ row: MessageRow; opened: Opened }> {
  const [row] = await db.select().from(dmMessages).where(eq(dmMessages.id, messageId));
  if (!row) throw messageNotFound();
  const opened = await requireConversation(db, me, row.conversationId).catch(() => null);
  if (!opened) throw messageNotFound();
  const [visible] = await db.select({ id: dmMessages.id }).from(dmMessages).where(and(eq(dmMessages.id, messageId), visibleTo(me, opened.me.clearedAt)));
  if (!visible) throw messageNotFound();
  return { row, opened };
}

export async function editMessage(deps: MessagesDeps, me: string, messageId: string, text: string): Promise<DirectMessage> {
  const { db } = deps;
  const { row, opened } = await requireMessage(db, me, messageId);
  // Изменить можно только своё и только текст (пересланное — нельзя)
  if (row.senderProfileId !== me || row.forwardedFrom !== null || row.text === null) throw new ApiError(403, 'forbidden', 'Это сообщение нельзя изменить', 'messages.cannotEdit');
  // При блокировке в любую сторону старые сообщения тоже не меняются
  if (await isBlockedEitherWay(db, me, opened.peerId)) throw cannotWrite('blocked');
  const [saved] = await db.update(dmMessages).set({ text: text.trim(), editedAt: new Date() }).where(eq(dmMessages.id, messageId)).returning();
  await emitMessage(deps, 'message_updated', saved!, me, opened.peerId);
  const peer = await peerParticipant(db, row.conversationId, opened.peerId);
  return (await viewMessages(db, me, [saved!], peer?.lastReadAt ?? null))[0]!;
}

// «Удалить у себя» — любое сообщение; «Удалить у всех» — только своё
export async function deleteMessage(deps: MessagesDeps, me: string, messageId: string, forAll: boolean): Promise<void> {
  const { db } = deps;
  const { row, opened } = await requireMessage(db, me, messageId);
  if (!forAll) {
    await db.insert(dmHiddenMessages).values({ messageId, profileId: me }).onConflictDoNothing();
    await emit(deps.bus, me, { type: 'message_deleted', conversationId: row.conversationId, messageId });
    await emit(deps.bus, me, { type: 'unread' });
    return;
  }
  if (row.senderProfileId !== me) throw new ApiError(403, 'forbidden', 'Удалить у всех можно только своё сообщение', 'messages.cannotDeleteForAll');
  const files = await db.select({ mediaId: dmAttachments.mediaId, storageKey: mediaFiles.storageKey }).from(dmAttachments).innerJoin(mediaFiles, eq(mediaFiles.id, dmAttachments.mediaId)).where(eq(dmAttachments.messageId, messageId));
  await db.delete(dmMessages).where(eq(dmMessages.id, messageId));
  if (files.length > 0) await db.delete(mediaFiles).where(inArray(mediaFiles.id, files.map((file) => file.mediaId)));
  await Promise.all(files.map((file) => deps.media.delete(file.storageKey).catch(() => undefined)));
  for (const profileId of [me, opened.peerId]) {
    await emit(deps.bus, profileId, { type: 'message_deleted', conversationId: row.conversationId, messageId });
    await emit(deps.bus, profileId, { type: 'conversation', conversationId: row.conversationId });
  }
  await emit(deps.bus, opened.peerId, { type: 'unread' });
}

export async function reactToMessage(deps: MessagesDeps, me: string, messageId: string, input: ReactMessageRequest): Promise<DirectMessage> {
  const { db } = deps;
  const { row, opened } = await requireMessage(db, me, messageId);
  if (await isBlockedEitherWay(db, me, opened.peerId)) throw cannotWrite('blocked');
  if (input.emoji === null) await db.delete(dmReactions).where(and(eq(dmReactions.messageId, messageId), eq(dmReactions.profileId, me)));
  else
    await db
      .insert(dmReactions)
      .values({ messageId, profileId: me, emoji: input.emoji, createdAt: new Date() })
      .onConflictDoUpdate({ target: [dmReactions.messageId, dmReactions.profileId], set: { emoji: input.emoji, createdAt: new Date() } });
  await emitMessage(deps, 'message_updated', row, me, opened.peerId);
  const peer = await peerParticipant(db, row.conversationId, opened.peerId);
  return (await viewMessages(db, me, [row], peer?.lastReadAt ?? null))[0]!;
}

// ---------- Прочитано, без звука, очистить ----------

export async function markRead(deps: MessagesDeps, me: string, conversationId: string, messageId: string): Promise<void> {
  const { db } = deps;
  const opened = await requireConversation(db, me, conversationId);
  const [message] = await db.select({ createdAt: dmMessages.createdAt }).from(dmMessages).where(and(eq(dmMessages.id, messageId), eq(dmMessages.conversationId, conversationId)));
  if (!message) throw messageNotFound();
  if (opened.me.lastReadAt && opened.me.lastReadAt.getTime() >= message.createdAt.getTime()) return;
  await db.update(dmParticipants).set({ lastReadAt: message.createdAt }).where(and(eq(dmParticipants.conversationId, conversationId), eq(dmParticipants.profileId, me)));
  if (!(await isBlockedEitherWay(db, me, opened.peerId))) await emit(deps.bus, opened.peerId, { type: 'read', conversationId, readAt: message.createdAt.toISOString() });
  await emit(deps.bus, me, { type: 'unread' });
}

export async function setMuted(deps: MessagesDeps, me: string, conversationId: string, muted: boolean): Promise<void> {
  await requireConversation(deps.db, me, conversationId);
  await deps.db.update(dmParticipants).set({ muted }).where(and(eq(dmParticipants.conversationId, conversationId), eq(dmParticipants.profileId, me)));
  await emit(deps.bus, me, { type: 'conversation', conversationId });
  await emit(deps.bus, me, { type: 'unread' });
}

// «Очистить историю» и «Удалить чат» — только у себя: собеседник свою историю сохраняет
export async function clearHistory(deps: MessagesDeps, me: string, conversationId: string): Promise<void> {
  await requireConversation(deps.db, me, conversationId);
  const now = new Date();
  await deps.db.update(dmParticipants).set({ clearedAt: now, lastReadAt: now }).where(and(eq(dmParticipants.conversationId, conversationId), eq(dmParticipants.profileId, me)));
  await emit(deps.bus, me, { type: 'conversation', conversationId });
  await emit(deps.bus, me, { type: 'unread' });
}

// ---------- «Медиафайлы» ----------

export async function listMedia(db: Db, me: string, conversationId: string, kind: MessageMediaKind, before: string | undefined): Promise<MessageMediaPage> {
  const opened = await requireConversation(db, me, conversationId);
  const cursor = decodeCursor(before);
  const older = cursor ? or(lt(dmMessages.createdAt, cursor.at), and(eq(dmMessages.createdAt, cursor.at), lt(dmMessages.id, cursor.id))) : undefined;
  const base = and(eq(dmMessages.conversationId, conversationId), visibleTo(me, opened.me.clearedAt), older);

  if (kind === 'links') {
    const rows = await db
      .select({ id: dmMessages.id, text: dmMessages.text, createdAt: dmMessages.createdAt })
      .from(dmMessages)
      .where(and(base, sql`${dmMessages.text} ~* 'https?://'`))
      .orderBy(desc(dmMessages.createdAt), desc(dmMessages.id))
      .limit(MESSAGE_MEDIA_PAGE_SIZE + 1);
    const page = rows.slice(0, MESSAGE_MEDIA_PAGE_SIZE);
    const items: MessageMediaItem[] = page.flatMap((row) => extractLinks(row.text).map((url) => ({ kind: 'link' as const, messageId: row.id, url, createdAt: row.createdAt.toISOString() })));
    const last = page.at(-1);
    return { items, nextCursor: rows.length > MESSAGE_MEDIA_PAGE_SIZE && last ? encodeCursor(last.createdAt, last.id) : null };
  }

  const rows = await db
    .select({ messageId: dmMessages.id, createdAt: dmMessages.createdAt, mediaId: mediaFiles.id, width: mediaFiles.width, height: mediaFiles.height, bytes: mediaFiles.bytes, mime: mediaFiles.mime, fileName: dmAttachments.fileName })
    .from(dmAttachments)
    .innerJoin(dmMessages, eq(dmMessages.id, dmAttachments.messageId))
    .innerJoin(mediaFiles, eq(mediaFiles.id, dmAttachments.mediaId))
    .where(and(base, eq(dmAttachments.kind, kind === 'photos' ? 'photo' : 'file')))
    .orderBy(desc(dmMessages.createdAt), desc(dmMessages.id), asc(dmAttachments.position))
    .limit(MESSAGE_MEDIA_PAGE_SIZE + 1);
  // Курсор — по сообщению: обрезаем по границе сообщения, чтобы не потерять его остальные вложения
  let page = rows.slice(0, MESSAGE_MEDIA_PAGE_SIZE);
  const more = rows.length > MESSAGE_MEDIA_PAGE_SIZE;
  if (more) {
    const cut = page.at(-1)!.messageId;
    const trimmed = page.filter((row) => row.messageId !== cut);
    if (trimmed.length > 0) page = trimmed;
  }
  const items: MessageMediaItem[] = page.map((row) =>
    kind === 'photos'
      ? { kind: 'photo', messageId: row.messageId, mediaId: row.mediaId, url: mediaPath(row.mediaId), width: row.width, height: row.height, createdAt: row.createdAt.toISOString() }
      : { kind: 'file', messageId: row.messageId, fileId: row.mediaId, name: row.fileName ?? 'file', size: row.bytes, mime: row.mime, createdAt: row.createdAt.toISOString() },
  );
  const last = page.at(-1);
  return { items, nextCursor: more && last ? encodeCursor(last.createdAt, last.messageId) : null };
}

// ---------- Файлы ----------

// Тип файла проверяем по содержимому, а не только по заявленному: под видом PDF не пройдёт страница со скриптом
function matchesType(data: Buffer, mime: string): boolean {
  const starts = (...bytes: number[]) => bytes.every((byte, index) => data[index] === byte);
  switch (mime) {
    case 'application/pdf':
      return starts(0x25, 0x50, 0x44, 0x46);
    case 'application/zip':
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
    case 'application/vnd.openxmlformats-officedocument.presentationml.presentation':
      return starts(0x50, 0x4b, 0x03, 0x04);
    case 'application/msword':
    case 'application/vnd.ms-excel':
    case 'application/vnd.ms-powerpoint':
      return starts(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1);
    case 'text/plain':
      return !data.includes(0) && Buffer.from(data.toString('utf8'), 'utf8').equals(data);
    default:
      return false;
  }
}

export async function uploadMessageFile(deps: { db: Db; media: MediaStorage }, accountId: string, body: unknown, declaredType: string | undefined, rawName: string | undefined): Promise<UploadMessageFileResponse> {
  const account = await getAccountStanding(deps.db, accountId);
  if (!account) throw unauthorized();
  if (account.role === 'guest') throw forbidden();
  requireNotBanned(account, new Date());
  fileLimit(accountId);
  const invalid = () => new ApiError(415, 'media_invalid', 'Такой тип файла не подходит', 'messages.fileType');
  if (!Buffer.isBuffer(body) || body.length === 0) throw invalid();
  if (body.length > MESSAGE_FILE_MAX_BYTES) throw new ApiError(413, 'media_too_large', 'Файл больше 20 МБ', 'messages.fileTooLarge');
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
  await deps.db.insert(mediaFiles).values({ id, ownerAccountId: accountId, purpose: 'message_file', storageKey: `${id}.bin`, mime, width: 0, height: 0, bytes: body.length, createdAt: new Date() });
  return { fileId: id, name, size: body.length, mime };
}

// Скачать файл может только участник переписки, которому сообщение видно
export async function readMessageFile(deps: { db: Db; media: MediaStorage }, me: string, fileId: string): Promise<{ data: Buffer; mime: string; name: string }> {
  const missing = () => new ApiError(404, 'not_found', 'Файл не найден', 'messages.fileNotFound');
  const [row] = await deps.db
    .select({ messageId: dmAttachments.messageId, fileName: dmAttachments.fileName, storageKey: mediaFiles.storageKey, mime: mediaFiles.mime })
    .from(dmAttachments)
    .innerJoin(mediaFiles, eq(mediaFiles.id, dmAttachments.mediaId))
    .where(and(eq(dmAttachments.mediaId, fileId), eq(dmAttachments.kind, 'file')));
  if (!row) throw missing();
  await requireMessage(deps.db, me, row.messageId).catch(() => {
    throw missing();
  });
  const data = await deps.media.get(row.storageKey);
  if (!data) throw missing();
  return { data, mime: row.mime, name: row.fileName ?? 'file' };
}

// ---------- Для живого соединения ----------

// С кем у человека есть переписки (последние 200) — им сообщаем, что он в сети или вышел
export async function peersOf(db: Db, me: string): Promise<string[]> {
  const rows = await db
    .select({ low: dmConversations.profileLow, high: dmConversations.profileHigh })
    .from(dmConversations)
    .where(and(or(eq(dmConversations.profileLow, me), eq(dmConversations.profileHigh, me)), isNotNull(dmConversations.lastMessageAt)))
    .orderBy(desc(dmConversations.lastMessageAt))
    .limit(200);
  return rows.map((row) => (row.low === me ? row.high : row.low));
}

// Статус `subject` глазами каждого собеседника — с учётом их правил
export async function emitPresence(deps: { db: Db; bus: RealtimeBus }, subject: string): Promise<void> {
  const peers = await peersOf(deps.db, subject);
  if (peers.length === 0) return;
  const row = (await loadPeers(deps.db, [subject])).get(subject);
  if (!row) return;
  for (const viewer of peers) {
    const lastSeen = await peerLastSeen(deps, viewer, row);
    // Кому положено «был(а) недавно» (настройка, блокировка), событие не шлём: сам момент прихода выдал бы вход и выход
    if (lastSeen.state === 'recently') continue;
    await emit(deps.bus, viewer, { type: 'presence', profileId: subject, lastSeen });
  }
}

// «Печатает…»: только участнику переписки и только если мне можно ему писать (нет блокировки, пускает настройка)
export async function emitTyping(deps: { db: Db; bus: RealtimeBus }, me: string, conversationId: string): Promise<void> {
  const opened = await requireConversation(deps.db, me, conversationId);
  if (await writeBlocker(deps.db, me, opened.peerId, conversationId)) return;
  await emit(deps.bus, opened.peerId, { type: 'typing', conversationId });
}

// Отметка «был в сети» при выходе из приложения — точное время, без ограничения «раз в минуту»
export async function markOffline(db: Db, profileId: string): Promise<void> {
  await db.update(profiles).set({ lastSeenAt: new Date() }).where(eq(profiles.id, profileId));
}
