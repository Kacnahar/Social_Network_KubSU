// Уведомления соцсети (ядро): единая функция notify(), список, непрочитанные, настройки.
// Модули (посты, форум, истории) вызывают notify() после своего действия; ядро о модулях не знает.
// Про голосовые комнаты сюда ничего не пишется (жёсткое правило 2).

import {
  NOTIFICATIONS_PAGE_SIZE,
  NOTIFICATION_TYPES,
  isNotificationConnected,
  notificationPath,
  type NotificationItem,
  type NotificationSettings,
  type NotificationType,
  type NotificationsPage,
  type SaveNotificationSettingsRequest,
} from '@app/shared';
import { and, desc, eq, gt, inArray, isNull, lt, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { isUniqueViolation, type Db, type DbOrTx } from '../../db/client';
import { notificationActors, notificationSettings, notifications, profiles, pushJobs } from '../../db/schema';
import { isBlockedEitherWay, notBlockedWith, onBlock } from '../blocks/service';
import { validationError } from '../errors';
import { canMention, canSeeContent } from '../friends/service';
import { loadAuthors } from '../profile/service';

export type NotifyInput = {
  type: NotificationType;
  recipientProfileId: string;
  actorProfileId: string;
  targetId?: string | null;
  subId?: string | null;
  // Начало текста комментария или сообщения (обрезается здесь)
  preview?: string | null;
};

const PREVIEW_MAX = 120;
// Склеенное уведомление снова присылает push не чаще раза в час
const REGROUP_PUSH_MS = 60 * 60 * 1000;

// Какие события склеиваются и по какому признаку
function groupKeyOf(input: NotifyInput): string | null {
  switch (input.type) {
    case 'post_like':
      return `post_like:${input.targetId}`;
    case 'comment_like':
      return `comment_like:${input.subId}`;
    case 'forum_reply':
      return `forum_reply:${input.targetId}`;
    case 'forum_like':
      return `forum_like:${input.subId ?? input.targetId}`;
    case 'story_like':
      return `story_like:${input.subId}`;
    // Ответы на истории от одного человека — одна строка на переписку, пока она не прочитана
    case 'story_reply':
      return `story_reply:${input.targetId}`;
    default:
      return null;
  }
}

const trimPreview = (text: string | null | undefined): string | null => {
  if (!text) return null;
  const flat = text.replace(/\s+/g, ' ').trim();
  if (!flat) return null;
  return flat.length > PREVIEW_MAX ? `${flat.slice(0, PREVIEW_MAX - 1)}…` : flat;
};

// Можно ли вообще сообщать: не себе, нет блокировки в любую сторону, конфиденциальность получателя
export async function mayNotify(db: DbOrTx, input: NotifyInput): Promise<boolean> {
  if (!isNotificationConnected(input.type)) return false;
  // Напоминание (Афиша) человек «присылает» себе сам: других проверок для него нет
  if (SELF_TYPES.includes(input.type)) return input.recipientProfileId === input.actorProfileId;
  if (input.recipientProfileId === input.actorProfileId) return false;
  if (await isBlockedEitherWay(db, input.actorProfileId, input.recipientProfileId)) return false;
  // Отметить можно только того, кто это разрешил («Кто может отмечать меня»)
  if (input.type === 'story_mention' && !(await canMention(db, input.actorProfileId, input.recipientProfileId))) return false;
  // Действия с публикациями получателя: у закрытого аккаунта — только от тех, кто их видит (друзья)
  if ((input.type === 'post_comment' || input.type === 'post_like') && !(await canSeeContent(db, input.actorProfileId, input.recipientProfileId))) return false;
  return true;
}

// Уведомления, которые человек получает по своей же просьбе (не действие другого человека). В списке у них actor = null
const SELF_TYPES: readonly NotificationType[] = ['event_reminder'];

type Settings = { pushEnabled: boolean; pausedUntil: Date | null; disabledTypes: string[] };

async function loadSettings(db: DbOrTx, profileId: string): Promise<Settings> {
  const [row] = await db.select().from(notificationSettings).where(eq(notificationSettings.profileId, profileId));
  return row ?? { pushEnabled: true, pausedUntil: null, disabledTypes: [] };
}

// Типы, которые нельзя выключить в настройках. Сейчас таких нет: уведомлений о безопасности (вход с нового
// устройства, смена почты или пароля) в колокольчике нет — эти события приходят письмом на почту.
// Если появятся — вписать сюда, и они будут приходить всегда
export const ALWAYS_ON_NOTIFICATION_TYPES: readonly NotificationType[] = [];

// Включён ли тип у получателя. Выключенный тип не создаёт ни строки в колокольчике, ни push.
// Старые строки при выключении не удаляются; включил обратно — новые снова приходят
export function typeEnabled(settings: Settings, type: NotificationType): boolean {
  return ALWAYS_ON_NOTIFICATION_TYPES.includes(type) || !settings.disabledTypes.includes(type);
}

// Пришлёт ли push этот тип прямо сейчас (общий выключатель push и пауза касаются только push, не списка)
export function pushAllowed(settings: Settings, type: NotificationType, now: Date): boolean {
  if (!settings.pushEnabled) return false;
  if (settings.pausedUntil && settings.pausedUntil.getTime() > now.getTime()) return false;
  return typeEnabled(settings, type);
}

// ---------- Тексты push (push не переводятся — см. «Перевод интерфейса») ----------

const ACTIONS: Record<NotificationType, string> = {
  post_comment: 'комментарий к вашей публикации',
  comment_reply: 'ответ на ваш комментарий',
  post_like: 'оценили вашу публикацию',
  comment_like: 'оценили ваш комментарий',
  post_mention: 'отметили вас',
  friend_request: 'заявка в друзья',
  friend_accept: 'заявка в друзья принята',
  story_mention: 'отметили вас в истории',
  story_reply: 'ответ на вашу историю',
  story_like: 'оценили вашу историю',
  forum_reply: 'новое сообщение в вашей теме',
  forum_like: 'оценили ваше сообщение на форуме',
  forum_best_answer: 'ваш ответ выбран лучшим',
  direct_message: 'новое сообщение',
  event_reminder: 'скоро событие',
};

// Заголовок push — раздел соцсети (название приложения ещё не выбрано, вопрос F1)
const TITLES: Record<NotificationType, string> = {
  post_comment: 'Публикации',
  comment_reply: 'Публикации',
  post_like: 'Публикации',
  comment_like: 'Публикации',
  post_mention: 'Публикации',
  friend_request: 'Друзья',
  friend_accept: 'Друзья',
  story_mention: 'Истории',
  story_reply: 'Истории',
  story_like: 'Истории',
  forum_reply: 'Форум',
  forum_like: 'Форум',
  forum_best_answer: 'Форум',
  direct_message: 'Сообщения',
  event_reminder: 'Афиша',
};

// В push на телефон (через Expo, Apple, Google) не кладём ссылки на конкретных людей: адрес профиля или истории
// содержит id человека. Такие уведомления открывают список уведомлений, остальные — сам пост или тему
const PERSON_TYPES: readonly NotificationType[] = ['friend_request', 'friend_accept', 'story_mention', 'story_reply', 'story_like'];

// Повторный push по одной и той же паре людей и типу (заявка — отзыв — заявка, отметка в каждой новой истории) —
// не чаще раза в час; запись в списке при этом создаётся. Память сервера: после перезапуска счёт начинается заново
const REPEAT_PUSH_MS = 60 * 60 * 1000;
const REPEAT_TYPES: readonly NotificationType[] = ['friend_request', 'friend_accept', 'story_mention'];
const lastRepeatPush = new Map<string, number>();
function repeatPushTooSoon(input: NotifyInput, now: Date): boolean {
  if (!REPEAT_TYPES.includes(input.type)) return false;
  const key = `${input.type}:${input.actorProfileId}:${input.recipientProfileId}`;
  const last = lastRepeatPush.get(key);
  if (last !== undefined && now.getTime() - last < REPEAT_PUSH_MS) return true;
  if (lastRepeatPush.size > 50_000) for (const [k, at] of lastRepeatPush) if (now.getTime() - at >= REPEAT_PUSH_MS) lastRepeatPush.delete(k);
  lastRepeatPush.set(key, now.getTime());
  return false;
}

const others = (count: number): string => {
  const mod10 = count % 10;
  const mod100 = count % 100;
  const word = mod10 === 1 && mod100 !== 11 ? 'человек' : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? 'человека' : 'человек';
  return ` и ещё ${count} ${word}`;
};

export function pushTexts(type: NotificationType, actorName: string, othersCount: number, preview: string | null) {
  // Напоминание Афиши: в браузер — название события, на телефон — без него (как и у остальных типов)
  if (type === 'event_reminder') return { title: TITLES[type], body: preview ? `Скоро: «${preview}»` : 'Скоро событие', nativeBody: 'Скоро событие' };
  const who = `${actorName}${othersCount > 0 ? others(othersCount) : ''}`;
  const action = ACTIONS[type];
  const body = preview ? `${who}: ${action} — «${preview}»` : `${who}: ${action}`;
  // Для телефонов текст идёт через серверы Expo, Apple и Google (за рубежом) — без имён и текста людей (правило 5)
  const nativeBody = action.charAt(0).toUpperCase() + action.slice(1);
  return { title: TITLES[type], body, nativeBody };
}

// ---------- notify ----------

// Создать (или склеить) уведомление и, если получатель разрешил, поставить push в очередь.
// Ошибка здесь не должна ломать действие пользователя — вызывайте через notifySafely.
export async function notify(db: Db, input: NotifyInput, now: Date = new Date()): Promise<void> {
  if (!(await mayNotify(db, input))) return;
  const [recipient] = await db.select({ accountId: profiles.accountId }).from(profiles).where(eq(profiles.id, input.recipientProfileId));
  if (!recipient) return;

  // Единственное место проверки «тип выключен»: обработчики (комментарии, лайки, друзья…) об этом не знают
  const settings = await loadSettings(db, input.recipientProfileId);
  if (!typeEnabled(settings, input.type)) return;

  // Личные сообщения в список уведомлений не попадают (у них свой счётчик на кнопке сообщений) — только push
  if (input.type === 'direct_message') return queueMessagePush(db, input, settings, recipient.accountId, now);

  const groupKey = groupKeyOf(input);
  const preview = trimPreview(input.preview);
  const result = await saveRow(db, input, groupKey, preview, now);
  if (!result) return;

  if (!pushAllowed(settings, input.type, now) || !result.pushNow || repeatPushTooSoon(input, now)) return;

  const [actor] = await db.select({ displayName: profiles.displayName }).from(profiles).where(eq(profiles.id, input.actorProfileId));
  const texts = pushTexts(input.type, actor?.displayName ?? 'Пользователь', result.actorCount - 1, preview);
  const url = notificationPath({ type: input.type, targetId: input.targetId ?? null, subId: input.subId ?? null });
  await db.update(notifications).set({ lastPushedAt: now }).where(eq(notifications.id, result.id));
  await db.insert(pushJobs).values({
    accountId: recipient.accountId,
    notificationId: result.id,
    payload: { ...texts, url, nativeUrl: PERSON_TYPES.includes(input.type) ? '/notifications' : url },
    nextAttemptAt: now,
    createdAt: now,
  });
}

// Push о личном сообщении: с учётом общего выключателя, паузы и типа. Записи в списке нет.
// Решать, слать ли вообще (переписка открыта, «без звука»), — модулю сообщений; сюда он приходит, только если слать
async function queueMessagePush(db: Db, input: NotifyInput, settings: Settings, recipientAccountId: string, now: Date): Promise<void> {
  if (!pushAllowed(settings, input.type, now)) return;
  const [actor] = await db.select({ displayName: profiles.displayName }).from(profiles).where(eq(profiles.id, input.actorProfileId));
  const texts = pushTexts(input.type, actor?.displayName ?? 'Пользователь', 0, trimPreview(input.preview));
  const url = notificationPath({ type: input.type, targetId: input.targetId ?? null, subId: null });
  // На телефон — без адреса переписки: только экран «Сообщения»
  await db.insert(pushJobs).values({ accountId: recipientAccountId, notificationId: null, payload: { ...texts, url, nativeUrl: '/messages' }, nextAttemptAt: now, createdAt: now });
}

// Для модулей: уведомление — дополнение к действию, его сбой не отменяет комментарий или лайк
export async function notifySafely(db: Db, input: NotifyInput, onError: (error: unknown) => void = () => undefined): Promise<void> {
  try {
    await notify(db, input);
  } catch (error) {
    onError(error);
  }
}

async function saveRow(
  db: Db,
  input: NotifyInput,
  groupKey: string | null,
  preview: string | null,
  now: Date,
): Promise<{ id: string; actorCount: number; pushNow: boolean } | null> {
  const base = {
    recipientProfileId: input.recipientProfileId,
    actorProfileId: input.actorProfileId,
    type: input.type,
    targetId: input.targetId ?? null,
    subId: input.subId ?? null,
    preview,
    updatedAt: now,
  };
  if (!groupKey) {
    const [row] = await db.insert(notifications).values({ ...base, createdAt: now }).returning({ id: notifications.id });
    await db.insert(notificationActors).values({ notificationId: row!.id, actorProfileId: input.actorProfileId });
    return { id: row!.id, actorCount: 1, pushNow: true };
  }

  // Две попытки: если одновременно кто-то создал ту же группу, вторая попытка её найдёт
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const [open] = await db
      .select({ id: notifications.id, actorCount: notifications.actorCount, lastPushedAt: notifications.lastPushedAt })
      .from(notifications)
      .where(and(eq(notifications.recipientProfileId, input.recipientProfileId), eq(notifications.groupKey, groupKey), isNull(notifications.readAt)));
    if (open) {
      const added = await db
        .insert(notificationActors)
        .values({ notificationId: open.id, actorProfileId: input.actorProfileId })
        .onConflictDoNothing()
        .returning({ id: notificationActors.actorProfileId });
      // Тот же человек ещё раз (снял и снова поставил лайк) — ничего нового
      if (added.length === 0) return null;
      const [updated] = await db
        .update(notifications)
        .set({ ...base, actorCount: sql`${notifications.actorCount} + 1` })
        .where(eq(notifications.id, open.id))
        .returning({ actorCount: notifications.actorCount });
      const pushNow = !open.lastPushedAt || now.getTime() - open.lastPushedAt.getTime() >= REGROUP_PUSH_MS;
      return { id: open.id, actorCount: updated?.actorCount ?? open.actorCount + 1, pushNow };
    }
    try {
      const [row] = await db.insert(notifications).values({ ...base, groupKey, createdAt: now }).returning({ id: notifications.id });
      await db.insert(notificationActors).values({ notificationId: row!.id, actorProfileId: input.actorProfileId });
      return { id: row!.id, actorCount: 1, pushNow: true };
    } catch (error) {
      if (!isUniqueViolation(error) || attempt > 0) throw error;
    }
  }
  return null;
}

// Удалили публикацию, комментарий, тему, сообщение или историю — уведомления о них больше не нужны
export async function removeNotificationsFor(db: DbOrTx, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  await db.delete(notifications).where(or(inArray(notifications.targetId, ids), inArray(notifications.subId, ids)));
}

// Сообщение, о котором уведомление (например, ответ на историю), исправили — в списке показываем новый текст
export async function updateNotificationPreview(db: DbOrTx, subId: string, preview: string | null): Promise<void> {
  await db.update(notifications).set({ preview: trimPreview(preview) }).where(eq(notifications.subId, subId));
}

// Заявку в друзья отозвали или отклонили — уведомление о ней убираем
export async function removeFriendRequestNotification(db: DbOrTx, from: string, to: string): Promise<void> {
  await db
    .delete(notifications)
    .where(and(eq(notifications.type, 'friend_request'), eq(notifications.actorProfileId, from), eq(notifications.recipientProfileId, to)));
}

// Дружбу прекратили — «заявку приняли» больше не нужно ни у одного из двоих (кто бы ни принимал). Об удалении не сообщаем
export async function removeFriendshipNotifications(db: DbOrTx, a: string, b: string): Promise<void> {
  await db
    .delete(notifications)
    .where(
      and(
        inArray(notifications.type, ['friend_request', 'friend_accept']),
        or(
          and(eq(notifications.actorProfileId, a), eq(notifications.recipientProfileId, b)),
          and(eq(notifications.actorProfileId, b), eq(notifications.recipientProfileId, a)),
        ),
      ),
    );
}

// При блокировке уведомления друг о друге исчезают в обе стороны
onBlock(async (tx, a, b) => {
  await tx
    .delete(notifications)
    .where(
      or(
        and(eq(notifications.recipientProfileId, a), eq(notifications.actorProfileId, b)),
        and(eq(notifications.recipientProfileId, b), eq(notifications.actorProfileId, a)),
      ),
    );
});

// ---------- Список ----------

const cursorSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z_[0-9a-f-]{36}$/);
const badRequest = () => validationError();

export async function listNotifications(db: Db, me: string, before: string | undefined): Promise<NotificationsPage> {
  let older;
  if (before !== undefined) {
    const parsed = cursorSchema.safeParse(before);
    if (!parsed.success) throw badRequest();
    const [iso, id] = parsed.data.split('_') as [string, string];
    const at = new Date(iso);
    older = or(lt(notifications.updatedAt, at), and(eq(notifications.updatedAt, at), lt(notifications.id, id)));
  }
  const rows = await db
    .select()
    .from(notifications)
    .where(and(eq(notifications.recipientProfileId, me), older, notBlockedWith(notifications.actorProfileId, me)))
    .orderBy(desc(notifications.updatedAt), desc(notifications.id))
    .limit(NOTIFICATIONS_PAGE_SIZE + 1);
  const page = rows.slice(0, NOTIFICATIONS_PAGE_SIZE);
  const authors = await loadAuthors(db, page.map((row) => row.actorProfileId));
  const items: NotificationItem[] = page.map((row) => ({
    notificationId: row.id,
    type: row.type,
    actor: SELF_TYPES.includes(row.type) ? null : (authors.get(row.actorProfileId) ?? null),
    othersCount: Math.max(0, row.actorCount - 1),
    // У заявок в друзья открывается профиль того, кто прислал
    targetId: row.type === 'friend_request' || row.type === 'friend_accept' ? row.actorProfileId : row.targetId,
    subId: row.subId,
    preview: row.preview,
    read: row.readAt !== null,
    createdAt: row.updatedAt.toISOString(),
  }));
  const last = page.at(-1);
  return { notifications: items, nextCursor: rows.length > NOTIFICATIONS_PAGE_SIZE && last ? `${last.updatedAt.toISOString()}_${last.id}` : null };
}

export async function unreadCount(db: Db, me: string): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(notifications)
    .where(and(eq(notifications.recipientProfileId, me), isNull(notifications.readAt), notBlockedWith(notifications.actorProfileId, me)));
  return row?.count ?? 0;
}

// Только свои: чужие идентификаторы просто не совпадут с получателем
export async function markRead(db: Db, me: string, ids: string[] | 'all', now: Date): Promise<void> {
  const mine = and(eq(notifications.recipientProfileId, me), isNull(notifications.readAt));
  await db
    .update(notifications)
    .set({ readAt: now })
    .where(ids === 'all' ? mine : and(mine, inArray(notifications.id, ids)));
}

// ---------- Настройки ----------

const toSettings = (row: Settings, now: Date): NotificationSettings => ({
  pushEnabled: row.pushEnabled,
  pausedUntil: row.pausedUntil && row.pausedUntil.getTime() > now.getTime() ? row.pausedUntil.toISOString() : null,
  types: Object.fromEntries(NOTIFICATION_TYPES.map((type) => [type, isNotificationConnected(type) && !row.disabledTypes.includes(type)])) as Record<
    NotificationType,
    boolean
  >,
});

export async function getNotificationSettings(db: Db, me: string, now: Date): Promise<NotificationSettings> {
  return toSettings(await loadSettings(db, me), now);
}

export async function saveNotificationSettings(db: Db, me: string, input: SaveNotificationSettingsRequest, now: Date): Promise<NotificationSettings> {
  const current = await loadSettings(db, me);
  const disabled = new Set(current.disabledTypes.filter((type) => (NOTIFICATION_TYPES as readonly string[]).includes(type)));
  for (const [type, enabled] of Object.entries(input.types ?? {})) {
    if (enabled) disabled.delete(type);
    else disabled.add(type);
  }
  const next: Settings = {
    pushEnabled: input.pushEnabled ?? current.pushEnabled,
    pausedUntil:
      input.pauseHours === undefined ? current.pausedUntil : input.pauseHours === 0 ? null : new Date(now.getTime() + input.pauseHours * 60 * 60 * 1000),
    disabledTypes: [...disabled].sort(),
  };
  await db
    .insert(notificationSettings)
    .values({ profileId: me, ...next, updatedAt: now })
    .onConflictDoUpdate({ target: notificationSettings.profileId, set: { ...next, updatedAt: now } });
  return toSettings(next, now);
}

// Уборка: прочитанные уведомления старше 90 дней не храним
const KEEP_READ_MS = 90 * 24 * 60 * 60 * 1000;
export async function purgeOldNotifications(db: Db, now: Date): Promise<void> {
  await db.delete(notifications).where(and(lt(notifications.readAt, new Date(now.getTime() - KEEP_READ_MS)), gt(notifications.readAt, new Date(0))));
}
