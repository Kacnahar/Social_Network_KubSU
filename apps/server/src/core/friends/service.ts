// Друзья и правила видимости, которые от них зависят: закрытый аккаунт, отметки @, статус «в сети».
// Это ядро: модули (посты, лента, истории, «Мне нравится») спрашивают здесь, что можно показать.

import { ONLINE_MINUTES, mediaPath, type Audience, type FriendItem, type Friendship, type LastSeen } from '@app/shared';
import { and, desc, eq, ilike, inArray, ne, or, sql, type SQL } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';
import { isUniqueViolation, type Db, type DbOrTx } from '../../db/client';
import { accounts, friendships, profiles } from '../../db/schema';
import { ApiError } from '../errors';
import { isBlockedEitherWay, notBlockedWith, unlessBlocked } from '../blocks/service';

export const privateAccount = () => new ApiError(403, 'private_account', 'Закрытый аккаунт. Добавьте в друзья, чтобы видеть публикации', 'friends.privateAccount');

const pairOf = (a: string, b: string): SQL =>
  or(
    and(eq(friendships.requesterProfileId, a), eq(friendships.addresseeProfileId, b)),
    and(eq(friendships.requesterProfileId, b), eq(friendships.addresseeProfileId, a)),
  )!;

export async function friendshipOf(db: DbOrTx, viewerProfileId: string | null, targetProfileId: string): Promise<Friendship> {
  if (viewerProfileId === null) return 'none';
  if (viewerProfileId === targetProfileId) return 'self';
  const [row] = await db.select().from(friendships).where(pairOf(viewerProfileId, targetProfileId));
  if (!row) return 'none';
  if (row.status === 'accepted') return 'friends';
  return row.requesterProfileId === viewerProfileId ? 'outgoing' : 'incoming';
}

// Моя дружба с каждым из людей списка — одним запросом (для списка чужих друзей)
export async function friendshipsWith(db: DbOrTx, viewerProfileId: string | null, ids: string[]): Promise<Map<string, Friendship>> {
  const result = new Map<string, Friendship>(ids.map((id) => [id, id === viewerProfileId ? 'self' : 'none']));
  if (viewerProfileId === null || ids.length === 0) return result;
  const rows = await db
    .select()
    .from(friendships)
    .where(
      or(
        and(eq(friendships.requesterProfileId, viewerProfileId), inArray(friendships.addresseeProfileId, ids)),
        and(eq(friendships.addresseeProfileId, viewerProfileId), inArray(friendships.requesterProfileId, ids)),
      ),
    );
  for (const row of rows) {
    const other = row.requesterProfileId === viewerProfileId ? row.addresseeProfileId : row.requesterProfileId;
    result.set(other, row.status === 'accepted' ? 'friends' : row.requesterProfileId === viewerProfileId ? 'outgoing' : 'incoming');
  }
  return result;
}

export async function areFriends(db: DbOrTx, a: string | null, b: string): Promise<boolean> {
  return (await friendshipOf(db, a, b)) === 'friends';
}

export async function friendIdsOf(db: DbOrTx, profileId: string | null): Promise<Set<string>> {
  if (profileId === null) return new Set();
  const rows = await db
    .select({ requester: friendships.requesterProfileId, addressee: friendships.addresseeProfileId })
    .from(friendships)
    .where(and(eq(friendships.status, 'accepted'), or(eq(friendships.requesterProfileId, profileId), eq(friendships.addresseeProfileId, profileId))));
  return new Set(rows.map((row) => (row.requester === profileId ? row.addressee : row.requester)));
}

export async function friendCountOf(db: DbOrTx, profileId: string): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(friendships)
    .where(and(eq(friendships.status, 'accepted'), or(eq(friendships.requesterProfileId, profileId), eq(friendships.addresseeProfileId, profileId))));
  return row?.count ?? 0;
}

// ---------- Закрытый аккаунт ----------

// Видны ли смотрящему публикации, фото, ответы и друзья владельца
// Список друзей: как остальное содержимое, плюс переключатель «Показывать список друзей»
export async function canSeeFriends(db: DbOrTx, viewerProfileId: string | null, ownerProfileId: string): Promise<boolean> {
  if (viewerProfileId === ownerProfileId) return true;
  const [owner] = await db.select({ showFriends: profiles.showFriends }).from(profiles).where(eq(profiles.id, ownerProfileId));
  return Boolean(owner?.showFriends) && (await canSeeContent(db, viewerProfileId, ownerProfileId));
}

export async function canSeeContent(db: DbOrTx, viewerProfileId: string | null, ownerProfileId: string): Promise<boolean> {
  if (viewerProfileId === ownerProfileId) return true;
  const [owner] = await db.select({ isPrivate: profiles.isPrivate }).from(profiles).where(eq(profiles.id, ownerProfileId));
  if (!owner) return false;
  // Блокировка в любую сторону скрывает всё
  if (await isBlockedEitherWay(db, viewerProfileId, ownerProfileId)) return false;
  return !owner.isPrivate || (await areFriends(db, viewerProfileId, ownerProfileId));
}

// Условие для списков: запись автора `author` видна смотрящему (автор открыт, это сам смотрящий или его друг)
// и между ними нет блокировки ни в одну сторону
export function visibleAuthor(author: AnyPgColumn, viewerProfileId: string | null): SQL {
  const open = sql`not exists (select 1 from ${profiles} p where p.id = ${author} and p.is_private)`;
  if (viewerProfileId === null) return open;
  return sql`(${notBlockedWith(author, viewerProfileId)} and (${author} = ${viewerProfileId} or ${open} or exists (
    select 1 from ${friendships} f where f.status = 'accepted'
      and ((f.requester_profile_id = ${author} and f.addressee_profile_id = ${viewerProfileId})
        or (f.requester_profile_id = ${viewerProfileId} and f.addressee_profile_id = ${author})))))`;
}

export async function profileExists(db: DbOrTx, profileId: string): Promise<boolean> {
  const [row] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.id, profileId));
  return Boolean(row);
}

// ---------- Кто может / кто видит ----------

const allows = (audience: Audience, isFriend: boolean): boolean => audience === 'all' || (audience === 'friends' && isFriend);

export async function canMention(db: DbOrTx, viewerProfileId: string, targetProfileId: string): Promise<boolean> {
  if (viewerProfileId === targetProfileId) return false;
  const [target] = await db.select({ policy: profiles.mentionPolicy }).from(profiles).where(eq(profiles.id, targetProfileId));
  if (!target) return false;
  if (await isBlockedEitherWay(db, viewerProfileId, targetProfileId)) return false;
  return allows(target.policy, await areFriends(db, viewerProfileId, targetProfileId));
}

// Статус «в сети». Взаимно, как в Telegram: если хотя бы один из двоих скрыл статус от другого, точного времени нет
export function lastSeenFor(
  target: { lastSeenAt: Date | null; lastSeenPolicy: Audience; showOnline?: boolean },
  viewer: { lastSeenPolicy: Audience } | null,
  relation: Friendship,
  now: Date,
): LastSeen {
  const isFriend = relation === 'friends';
  const shown = relation === 'self' || (allows(target.lastSeenPolicy, isFriend) && (viewer === null ? target.lastSeenPolicy === 'all' : allows(viewer.lastSeenPolicy, isFriend)));
  // «Показывать, когда я в сети» из «Редактировать профиль» выключено — то же, что «Никто»
  if (!shown || target.lastSeenAt === null || (relation !== 'self' && target.showOnline === false)) return { state: 'recently', at: null };
  if (now.getTime() - target.lastSeenAt.getTime() <= ONLINE_MINUTES * 60_000) return { state: 'online', at: null };
  return { state: 'at', at: target.lastSeenAt.toISOString() };
}

// Отмечаем «был в сети» не чаще раза в минуту
export async function touchLastSeen(db: Db, accountId: string, now: Date): Promise<void> {
  await db
    .update(profiles)
    .set({ lastSeenAt: now })
    .where(and(eq(profiles.accountId, accountId), or(sql`${profiles.lastSeenAt} is null`, sql`${profiles.lastSeenAt} < ${new Date(now.getTime() - 60_000)}`)));
}

// ---------- Заявки и списки ----------

const notFound = () => new ApiError(404, 'not_found', 'Такого профиля нет', 'profile.notFound');

async function requireTarget(db: Db, me: string, target: string): Promise<void> {
  if (me === target) throw new ApiError(400, 'validation_error', 'Нельзя добавить в друзья себя', 'friends.self');
  const [row] = await db
    .select({ role: accounts.role })
    .from(profiles)
    .innerJoin(accounts, eq(accounts.id, profiles.accountId))
    .where(eq(profiles.id, target));
  // Гость в друзья не добавляется
  if (!row || row.role === 'guest') throw notFound();
  // С тем, с кем блокировка, дружить нельзя; заблокированный видит то же, что для несуществующего профиля
  if (await isBlockedEitherWay(db, me, target)) throw notFound();
}

// «Добавить в друзья»: новая заявка; если человек уже звал меня — сразу дружба.
// Всё под замком пары: заявка не может проскочить одновременно с блокировкой (тогда — «не найдено»)
export async function befriend(db: Db, me: string, target: string, now: Date): Promise<Friendship> {
  await requireTarget(db, me, target);
  try {
    return await unlessBlocked(db, me, target, notFound, async (tx) => {
      const current = await friendshipOf(tx, me, target);
      if (current === 'friends' || current === 'outgoing') return current;
      if (current === 'incoming') {
        await tx.update(friendships).set({ status: 'accepted', acceptedAt: now }).where(and(eq(friendships.requesterProfileId, target), eq(friendships.addresseeProfileId, me)));
        return 'friends';
      }
      await tx.insert(friendships).values({ requesterProfileId: me, addresseeProfileId: target, status: 'pending', createdAt: now }).onConflictDoNothing();
      return friendshipOf(tx, me, target);
    });
  } catch (error) {
    // Встречная заявка пришла одновременно: пара уже есть (уникальность без учёта направления) — значит, принимаем её
    if (!isUniqueViolation(error)) throw error;
    return befriend(db, me, target, now);
  }
}

// Удалить из друзей, отменить свою заявку или отклонить чужую — одно действие
export async function unfriend(db: Db, me: string, target: string): Promise<Friendship> {
  await db.delete(friendships).where(pairOf(me, target));
  return 'none';
}

const item = {
  profileId: profiles.id,
  displayName: profiles.displayName,
  avatarMediaId: profiles.avatarMediaId,
  role: accounts.role,
  username: profiles.username,
};
type ItemRow = { profileId: string; displayName: string; avatarMediaId: string | null; role: FriendItem['role']; username: string | null };
export const toItem = (row: ItemRow) => ({
  profileId: row.profileId,
  displayName: row.displayName,
  avatarUrl: row.avatarMediaId ? mediaPath(row.avatarMediaId) : null,
  role: row.role,
  username: row.username,
});

// viewerProfileId — кто смотрит чужой список: люди, с которыми у него блокировка, в списке не показываются
export async function listFriends(db: Db, profileId: string, viewerProfileId: string | null = null): Promise<FriendItem[]> {
  const other = sql`case when ${friendships.requesterProfileId} = ${profileId} then ${friendships.addresseeProfileId} else ${friendships.requesterProfileId} end`;
  const rows = await db
    .select({ ...item, since: friendships.acceptedAt })
    .from(friendships)
    .innerJoin(profiles, eq(profiles.id, other))
    .innerJoin(accounts, eq(accounts.id, profiles.accountId))
    .where(
      and(
        eq(friendships.status, 'accepted'),
        or(eq(friendships.requesterProfileId, profileId), eq(friendships.addresseeProfileId, profileId)),
        // Дружба, которая успела появиться одновременно с блокировкой, не показывается
        notBlockedWith(profiles.id, profileId),
        notBlockedWith(profiles.id, viewerProfileId),
      ),
    )
    .orderBy(desc(friendships.acceptedAt));
  return rows.map((row) => ({ ...toItem(row), since: (row.since ?? new Date(0)).toISOString() }));
}

export async function listRequests(db: Db, profileId: string): Promise<FriendItem[]> {
  const rows = await db
    .select({ ...item, since: friendships.createdAt })
    .from(friendships)
    .innerJoin(profiles, eq(profiles.id, friendships.requesterProfileId))
    .innerJoin(accounts, eq(accounts.id, profiles.accountId))
    .where(and(eq(friendships.addresseeProfileId, profileId), eq(friendships.status, 'pending'), notBlockedWith(profiles.id, profileId)))
    .orderBy(desc(friendships.createdAt));
  return rows.map((row) => ({ ...toItem(row), since: row.since.toISOString() }));
}

// Подсказки для @: только те, кого мне можно отметить
export async function listMentionable(db: Db, me: string, query: string): Promise<ReturnType<typeof toItem>[]> {
  const words = query.trim().replace(/^@+/, '');
  const like = `%${words.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
  const friends = await friendIdsOf(db, me);
  const rows = await db
    .select(item)
    .from(profiles)
    .innerJoin(accounts, eq(accounts.id, profiles.accountId))
    .where(
      and(
        ne(profiles.id, me),
        ne(accounts.role, 'guest'),
        notBlockedWith(profiles.id, me),
        or(eq(profiles.mentionPolicy, 'all'), and(eq(profiles.mentionPolicy, 'friends'), friends.size > 0 ? inArray(profiles.id, [...friends]) : sql`false`)),
        words ? or(ilike(profiles.displayName, like), ilike(profiles.username, like)) : undefined,
      ),
    )
    .orderBy(profiles.displayName)
    .limit(20);
  return rows.map(toItem);
}
