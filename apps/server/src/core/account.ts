import { can, type Capability, type Role } from '@app/shared';
import { eq } from 'drizzle-orm';
import type { Db, DbOrTx } from '../db/client';
import { accounts, mediaFiles } from '../db/schema';
import { ApiError, unauthorized } from './errors';
import { deletePersonaOfAccount } from './identity';
import type { MediaStorage } from './media/storage';
// Ветки комментариев: чужие ответы под комментариями удаляемого человека должны уцелеть
import { removeCommentsOfAccount } from '../modules/posts/commentRemoval';

export type AccountStanding = { role: Role; status: 'active' | 'banned'; bannedUntil: Date | null; emailHash: string | null };

export async function getAccountStanding(db: DbOrTx, accountId: string): Promise<AccountStanding | null> {
  const [account] = await db
    .select({ role: accounts.role, status: accounts.status, bannedUntil: accounts.bannedUntil, emailHash: accounts.emailHash })
    .from(accounts)
    .where(eq(accounts.id, accountId));
  return account ?? null;
}

// Бан без срока — бессрочный; бан с истёкшим сроком уже не действует
export function isBanned(standing: Pick<AccountStanding, 'status' | 'bannedUntil'>, now: Date): boolean {
  return standing.status === 'banned' && (standing.bannedUntil === null || standing.bannedUntil > now);
}

export const forbidden = () => new ApiError(403, 'forbidden', 'Для вашей роли это недоступно', 'common.roleForbidden');

const dateFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' });

// Бан в соцсети: нельзя публиковать, лайкать и комментировать; смотреть и удалять своё — можно
export function requireNotBanned(account: Pick<AccountStanding, 'status' | 'bannedUntil'>, now: Date): void {
  if (!isBanned(account, now)) return;
  const untilDate = account.bannedUntil ? dateFormat.format(account.bannedUntil) : undefined;
  const until = account.bannedUntil ? ` до ${dateFormat.format(account.bannedUntil)}` : '';
  throw new ApiError(403, 'account_banned', `Вам временно запрещено публиковать, лайкать и комментировать${until}`,
    untilDate ? 'common.bannedUntil' : 'common.banned', untilDate ? { date: untilDate } : undefined);
}

// Проверка роли на сервере: скрытая в приложении кнопка защитой не считается
export async function requireCapability(db: DbOrTx, accountId: string, capability: Capability): Promise<AccountStanding> {
  const account = await getAccountStanding(db, accountId);
  if (!account) throw unauthorized();
  if (!can(account.role, capability)) throw forbidden();
  return account;
}

// Удаляет всё, что есть у человека: аккаунт, профиль, фото (и сами файлы), персону комнат
export async function deleteAccount(deps: { db: Db; media: MediaStorage }, accountId: string): Promise<void> {
  const files = await deps.db
    .select({ storageKey: mediaFiles.storageKey })
    .from(mediaFiles)
    .where(eq(mediaFiles.ownerAccountId, accountId));
  await deps.db.transaction(async (tx) => {
    await deletePersonaOfAccount(tx, accountId);
    await removeCommentsOfAccount(tx, accountId, new Date());
    await tx.delete(accounts).where(eq(accounts.id, accountId));
  });
  await Promise.all(files.map((file) => deps.media.delete(file.storageKey)));
}
