// Блокировка пользователей. Это ядро: модули соцсети (посты, лента, истории, форум, «Мне нравится», афиша)
// спрашивают здесь, нет ли блокировки между смотрящим и автором. Блокировка действует в обе стороны.
// Заблокированный о ней не узнаёт: всё, что от него скрыто, отвечает «не найдено» (404), а не «запрещено» (403).

import { BLOCKED_PAGE_SIZE, mediaPath, type BlockedItem, type BlockedPage } from '@app/shared';
import { and, desc, eq, lt, or, sql, type SQL } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';
import { z } from 'zod';
import type { Db, DbOrTx, Tx } from '../../db/client';
import { accounts, friendships, profileBlocks, profiles } from '../../db/schema';
import { ApiError } from '../errors';

// Одно и то же «не найдено» для несуществующего человека и для того, кто меня заблокировал
export const userNotFound = () => new ApiError(404, 'not_found', 'Пользователь не найден', 'profile.userNotFound');

const eitherWay = (a: string, b: string): SQL =>
  or(
    and(eq(profileBlocks.blockerProfileId, a), eq(profileBlocks.blockedProfileId, b)),
    and(eq(profileBlocks.blockerProfileId, b), eq(profileBlocks.blockedProfileId, a)),
  )!;

export async function isBlockedEitherWay(db: DbOrTx, a: string | null, b: string | null): Promise<boolean> {
  if (a === null || b === null || a === b) return false;
  const [row] = await db.select({ at: profileBlocks.createdAt }).from(profileBlocks).where(eitherWay(a, b)).limit(1);
  return Boolean(row);
}

// Заблокировал ли именно `blocker` человека `blocked` (в одну сторону)
export async function hasBlocked(db: DbOrTx, blocker: string | null, blocked: string): Promise<boolean> {
  if (blocker === null || blocker === blocked) return false;
  const [row] = await db
    .select({ at: profileBlocks.createdAt })
    .from(profileBlocks)
    .where(and(eq(profileBlocks.blockerProfileId, blocker), eq(profileBlocks.blockedProfileId, blocked)));
  return Boolean(row);
}

// Условие для списков: между автором `author` и смотрящим нет блокировки ни в одну сторону. Гостю без профиля — всегда да
export function notBlockedWith(author: AnyPgColumn, viewerProfileId: string | null): SQL {
  if (viewerProfileId === null) return sql`true`;
  return sql`not exists (select 1 from ${profileBlocks} pb where
    (pb.blocker_profile_id = ${viewerProfileId} and pb.blocked_profile_id = ${author})
    or (pb.blocker_profile_id = ${author} and pb.blocked_profile_id = ${viewerProfileId}))`;
}

// Условие: автор `author` НЕ заблокировал смотрящего (в одну сторону). Для того, кого заблокировали, записи блокирующего
// должны выглядеть удалёнными, а тот, кто сам заблокировал, видит на их месте «скрыто»
export function notBlockedBy(author: AnyPgColumn, viewerProfileId: string | null): SQL {
  if (viewerProfileId === null) return sql`true`;
  return sql`not exists (select 1 from ${profileBlocks} pb where pb.blocker_profile_id = ${author} and pb.blocked_profile_id = ${viewerProfileId})`;
}

// Две стороны блокировок человека: кого заблокировал он сам и кто заблокировал его
export async function blockSidesOf(db: DbOrTx, profileId: string | null): Promise<{ byMe: Set<string>; againstMe: Set<string> }> {
  const byMe = new Set<string>();
  const againstMe = new Set<string>();
  if (profileId === null) return { byMe, againstMe };
  const rows = await db
    .select({ blocker: profileBlocks.blockerProfileId, blocked: profileBlocks.blockedProfileId })
    .from(profileBlocks)
    .where(or(eq(profileBlocks.blockerProfileId, profileId), eq(profileBlocks.blockedProfileId, profileId)));
  for (const row of rows) {
    if (row.blocker === profileId) byMe.add(row.blocked);
    else againstMe.add(row.blocker);
  }
  return { byMe, againstMe };
}

// Замок на пару людей до конца транзакции. Его берут и блокировка, и всё, что создаёт связь между двумя людьми
// (заявка в друзья, лайк чужой записи): так лайк или заявка не могут «проскочить» одновременно с блокировкой
// и пережить её уборку — одно из двух дождётся другого
async function lockPair(tx: Tx, a: string, b: string): Promise<void> {
  const [low, high] = a < b ? [a, b] : [b, a];
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${low}), hashtext(${high}))`);
}

// Выполнить действие между двумя людьми, только если между ними нет блокировки (проверка и действие — под замком пары).
// Есть блокировка — ошибка `hidden` (обычно то же «не найдено», что для несуществующей записи)
export async function unlessBlocked<T>(db: Db, a: string, b: string, hidden: () => Error, action: (tx: Tx) => Promise<T>): Promise<T> {
  if (a === b) return db.transaction(action);
  return db.transaction(async (tx) => {
    await lockPair(tx, a, b);
    if (await isBlockedEitherWay(tx, a, b)) throw hidden();
    return action(tx);
  });
}

// Все, с кем у человека блокировка в любую сторону: для фильтров в памяти (истории, сообщения форума)
export async function blockedIdsOf(db: DbOrTx, profileId: string | null): Promise<Set<string>> {
  if (profileId === null) return new Set();
  const rows = await db
    .select({ blocker: profileBlocks.blockerProfileId, blocked: profileBlocks.blockedProfileId })
    .from(profileBlocks)
    .where(or(eq(profileBlocks.blockerProfileId, profileId), eq(profileBlocks.blockedProfileId, profileId)));
  return new Set(rows.map((row) => (row.blocker === profileId ? row.blocked : row.blocker)));
}

// ---------- Уборка при блокировке ----------

// Модули сами сообщают, что убрать при блокировке (лайки друг друга на записях друг друга).
// Так ядро не знает таблиц модулей: модуль при загрузке регистрирует свою функцию, ядро вызывает её в той же транзакции.
export type BlockCleanup = (tx: Tx, a: string, b: string) => Promise<void>;
const cleanups = new Set<BlockCleanup>();
export function onBlock(cleanup: BlockCleanup): void {
  cleanups.add(cleanup);
}

async function requireBlockTarget(db: DbOrTx, me: string, target: string): Promise<void> {
  if (me === target) throw new ApiError(400, 'validation_error', 'Нельзя заблокировать себя', 'blocks.self');
  const [row] = await db.select({ role: accounts.role }).from(profiles).innerJoin(accounts, eq(accounts.id, profiles.accountId)).where(eq(profiles.id, target));
  // Гостя заблокировать нельзя: у него нет ни записей, ни лайков, он только смотрит
  if (!row || row.role === 'guest') throw userNotFound();
}

// Заблокировать: блокировка, конец дружбы и заявок, лайки друг друга на записях друг друга — всё в одной транзакции.
// Повторная блокировка ничего не ломает
export async function block(db: Db, me: string, target: string, now: Date): Promise<void> {
  await requireBlockTarget(db, me, target);
  await db.transaction(async (tx) => {
    await lockPair(tx, me, target);
    await tx.insert(profileBlocks).values({ blockerProfileId: me, blockedProfileId: target, createdAt: now }).onConflictDoNothing();
    await tx
      .delete(friendships)
      .where(
        or(
          and(eq(friendships.requesterProfileId, me), eq(friendships.addresseeProfileId, target)),
          and(eq(friendships.requesterProfileId, target), eq(friendships.addresseeProfileId, me)),
        ),
      );
    for (const cleanup of cleanups) {
      await cleanup(tx, me, target);
      await cleanup(tx, target, me);
    }
  });
}

// Разблокировать: дружба сама не возвращается
export async function unblock(db: Db, me: string, target: string): Promise<void> {
  if (me === target) throw new ApiError(400, 'validation_error', 'Нельзя заблокировать себя', 'blocks.self');
  await db.delete(profileBlocks).where(and(eq(profileBlocks.blockerProfileId, me), eq(profileBlocks.blockedProfileId, target)));
}

// ---------- Мои заблокированные ----------

const cursorSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z_[0-9a-f-]{36}$/);

function decodeCursor(raw: string | undefined): { at: Date; id: string } | null {
  if (raw === undefined) return null;
  const parsed = cursorSchema.safeParse(raw);
  if (!parsed.success) throw new ApiError(400, 'validation_error', 'Некорректный запрос', 'common.badRequest');
  const [iso, id] = parsed.data.split('_') as [string, string];
  return { at: new Date(iso), id };
}

export async function listBlocked(db: Db, me: string, before: string | undefined): Promise<BlockedPage> {
  const cursor = decodeCursor(before);
  const mine = eq(profileBlocks.blockerProfileId, me);
  const rows = await db
    .select({
      profileId: profiles.id,
      displayName: profiles.displayName,
      avatarMediaId: profiles.avatarMediaId,
      role: accounts.role,
      username: profiles.username,
      blockedAt: profileBlocks.createdAt,
    })
    .from(profileBlocks)
    .innerJoin(profiles, eq(profiles.id, profileBlocks.blockedProfileId))
    .innerJoin(accounts, eq(accounts.id, profiles.accountId))
    .where(
      and(
        mine,
        cursor
          ? or(lt(profileBlocks.createdAt, cursor.at), and(eq(profileBlocks.createdAt, cursor.at), lt(profileBlocks.blockedProfileId, cursor.id)))
          : undefined,
      ),
    )
    .orderBy(desc(profileBlocks.createdAt), desc(profileBlocks.blockedProfileId))
    .limit(BLOCKED_PAGE_SIZE + 1);
  const [total] = await db.select({ count: sql<number>`count(*)::int` }).from(profileBlocks).where(mine);
  const page = rows.slice(0, BLOCKED_PAGE_SIZE);
  const last = page.at(-1);
  const items: BlockedItem[] = page.map((row) => ({
    profileId: row.profileId,
    displayName: row.displayName,
    avatarUrl: row.avatarMediaId ? mediaPath(row.avatarMediaId) : null,
    role: row.role,
    username: row.username,
    blockedAt: row.blockedAt.toISOString(),
  }));
  return {
    items,
    nextCursor: rows.length > BLOCKED_PAGE_SIZE && last ? `${last.blockedAt.toISOString()}_${last.profileId}` : null,
    total: total?.count ?? 0,
  };
}

// ---------- Заготовка для личных сообщений ----------

// Можно ли одному написать другому. Личных сообщений на сервере ещё нет (жёсткое правило 8) — когда появятся,
// чат должен спрашивать здесь. Пока правило одно: между людьми нет блокировки ни в одну сторону
export async function canMessage(db: DbOrTx, a: string, b: string): Promise<boolean> {
  if (a === b) return false;
  return !(await isBlockedEitherWay(db, a, b));
}
