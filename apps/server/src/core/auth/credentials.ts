// Смена почты и пароля, «задать пароль» и удаление аккаунта. Пароль и коды не попадают ни в ответы, ни в журнал
// (кроме журнала-заглушки писем на сервере разработки).
//
// Почта: шаг 1 — новая почта и текущий пароль; ответ одинаковый для любой почты, код уходит на НОВУЮ почту, только
// если она свободна; шаг 2 — код, и только тогда почта меняется (занята — «почта занята»). Пароль: текущий, новый по
// правилам регистрации. Аккаунт без пароля задаёт его по коду со своей почты. Удаление — по коду со своей почты.
// После смены почты или пароля завершаются все другие сеансы.

import {
  TEST_LOGIN_CODE,
  isTestLoginEmail,
  type AccountDeleteRequest,
  type AccountDeleteStartRequest,
  type MailChangeStartRequest,
  type MailChangeVerifyRequest,
  type PasswordChangeRequest,
  type PasswordSetupRequest,
} from '@app/shared';
import { and, eq, gt, isNull, lt, ne, sql } from 'drizzle-orm';
import type { Config } from '../../config';
import { isUniqueViolation, type Db } from '../../db/client';
import { ACCOUNT_CODE_PURPOSES, accountCodes, accounts, emailChangeCodes } from '../../db/schema';
import { deleteAccount } from '../account';
import type { MediaDeps } from '../media/service';
import { decryptEmail, encryptEmail, generateLoginCode, hashEmail, hashLoginCode, safeEqual } from '../crypto';
import { ApiError, invalidCode, tooManyRequests } from '../errors';
import { findAccountIdByEmailHash } from '../identity';
import { hashPassword, verifyPassword } from '../password';
import { endOtherSessions, type AuthDeps, type Session } from './service';

const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const CODE_MAX_ATTEMPTS = 5;

// Проверка текущего пароля: не больше 10 неверных попыток за 10 минут на аккаунт (общий счётчик для почты и пароля),
// чтобы с чужого открытого телефона нельзя было перебрать пароль
const PASSWORD_WINDOW_MS = 10 * 60 * 1000;
const PASSWORD_MAX_ATTEMPTS = 10;
const passwordAttempts = new Map<string, { count: number; since: number }>();

// Запросов кода на смену почты — не больше 10 в час на аккаунт
const PROBE_WINDOW_MS = 60 * 60 * 1000;
const PROBE_MAX = 10;
const probes = new Map<string, { count: number; since: number }>();

// Счётчик в памяти: попытка засчитывается сразу (до долгой проверки), поэтому пачка одновременных запросов не проходит мимо предела
function countAttempt(map: Map<string, { count: number; since: number }>, key: string, windowMs: number, max: number): boolean {
  const now = Date.now();
  const entry = map.get(key);
  const fresh = !entry || now - entry.since >= windowMs;
  const count = fresh ? 1 : entry.count + 1;
  map.set(key, { count, since: fresh ? now : entry.since });
  return count <= max;
}

const tooManyAttempts = () => new ApiError(429, 'too_many_requests', 'Слишком много попыток. Попробуйте через несколько минут', 'auth.tooManyAttempts');
const codeAlreadySent = () => tooManyRequests(60_000, 'Код уже отправлен. Попробуйте через минуту', 'auth.codeAlreadySent');
const mailTaken = () => new ApiError(409, 'mail_taken', 'Эта почта уже занята', 'account.mailTaken');

async function checkCurrentPassword(db: Db, accountId: string, password: string): Promise<void> {
  if (!countAttempt(passwordAttempts, accountId, PASSWORD_WINDOW_MS, PASSWORD_MAX_ATTEMPTS)) throw tooManyAttempts();

  const [account] = await db.select({ passwordHash: accounts.passwordHash, emailHash: accounts.emailHash }).from(accounts).where(eq(accounts.id, accountId));
  // Гость без почты: менять нечего
  if (!account?.emailHash) throw new ApiError(403, 'forbidden', 'Доступно только после регистрации', 'account.registeredOnly');
  if (!account.passwordHash) {
    await verifyPassword(password, null);
    throw new ApiError(400, 'no_password', 'У аккаунта ещё нет пароля. Войдите по коду из письма и задайте пароль позже', 'account.noPassword');
  }
  if (!(await verifyPassword(password, account.passwordHash))) {
    throw new ApiError(400, 'wrong_password', 'Неверный текущий пароль', 'account.wrongPassword');
  }
  passwordAttempts.delete(accountId);
}

// Своя почта — только владельцу (у гостя без регистрации — null) и есть ли у аккаунта пароль
export async function getOwnEmail(db: Db, config: Config, accountId: string): Promise<{ email: string | null; hasPassword: boolean }> {
  const [account] = await db.select({ emailEncrypted: accounts.emailEncrypted, passwordHash: accounts.passwordHash }).from(accounts).where(eq(accounts.id, accountId));
  return {
    email: account?.emailEncrypted ? decryptEmail(account.emailEncrypted, config.emailEncryptionKey) : null,
    hasPassword: Boolean(account?.passwordHash),
  };
}

export async function startMailChange(deps: AuthDeps, accountId: string, input: MailChangeStartRequest): Promise<{ devCode?: string }> {
  const { db, config } = deps;
  const now = new Date();
  await checkCurrentPassword(db, accountId, input.password);

  const newEmailHash = hashEmail(input.email, config.emailHashKey);
  const [current] = await db.select({ emailHash: accounts.emailHash }).from(accounts).where(eq(accounts.id, accountId));
  if (current?.emailHash === newEmailHash) throw new ApiError(400, 'same_mail', 'Это ваша текущая почта', 'account.sameMail');

  const [previous] = await db.select({ createdAt: emailChangeCodes.createdAt }).from(emailChangeCodes).where(eq(emailChangeCodes.accountId, accountId));
  if (previous && now.getTime() - previous.createdAt.getTime() < RESEND_COOLDOWN_MS) throw codeAlreadySent();

  if (!countAttempt(probes, accountId, PROBE_WINDOW_MS, PROBE_MAX)) throw tooManyAttempts();
  // Занята ли почта, наружу не говорим: ответ один и тот же. Адреса админов (ADMIN_EMAILS) сменой почты не получить —
  // только обычной регистрацией, поэтому они считаются занятыми
  const taken = config.adminEmailHashes.includes(newEmailHash) || (await findAccountIdByEmailHash(db, newEmailHash)) !== null;
  // На один адрес в одно время действует только один код: нельзя подбирать код к одному адресу сразу с многих аккаунтов.
  // Если на адрес уже ждёт код другого аккаунта, отвечаем как обычно (иначе ответ выдал бы, что адрес кем-то используется),
  // но письмо не отправляем, а код этой заявки не сработает — как у занятой почты
  const [pending] = await db
    .select({ accountId: emailChangeCodes.accountId })
    .from(emailChangeCodes)
    .where(and(eq(emailChangeCodes.newEmailHash, newEmailHash), ne(emailChangeCodes.accountId, accountId), gt(emailChangeCodes.expiresAt, now)));
  const deliverable = !taken && !pending;

  // Постоянный тестовый код — только при разработке и только для тестовых почт, как при входе
  const code = config.devTestAccounts && isTestLoginEmail(input.email) ? TEST_LOGIN_CODE : generateLoginCode();
  const row = {
    accountId,
    newEmailHash,
    newEmailEncrypted: encryptEmail(input.email, config.emailEncryptionKey),
    // Код привязан к новой почте: подменить почту между шагами нельзя
    codeHash: hashLoginCode(code, newEmailHash, config.emailHashKey),
    deliverable,
    attempts: 0,
    expiresAt: new Date(now.getTime() + CODE_TTL_MS),
    createdAt: now,
  };
  await db.insert(emailChangeCodes).values(row).onConflictDoUpdate({ target: emailChangeCodes.accountId, set: row });

  // На занятую почту письмо не уходит (TODO D3: письмо-предупреждение «на этот адрес уже есть аккаунт»).
  // Код при разработке показывается в любом случае — чтобы ответ не отличался
  if (deliverable) void deps.mailer.sendLoginCode(input.email, code).catch(deps.onMailError);
  return config.devExposeLoginCodes ? { devCode: code } : {};
}

// Почта меняется только при верном коде; затем завершаются все другие сеансы (как после смены пароля)
export async function verifyMailChange(deps: AuthDeps, session: Session, input: MailChangeVerifyRequest): Promise<number> {
  const { db, config } = deps;
  const now = new Date();
  const accountId = session.accountId;
  // Попытка засчитывается до сравнения и одним запросом: одновременные запросы не обойдут предел в 5 попыток
  const [row] = await db
    .update(emailChangeCodes)
    .set({ attempts: sql`${emailChangeCodes.attempts} + 1` })
    .where(and(eq(emailChangeCodes.accountId, accountId), lt(emailChangeCodes.attempts, CODE_MAX_ATTEMPTS)))
    .returning();
  if (!row) {
    const [exists] = await db.select({ accountId: emailChangeCodes.accountId }).from(emailChangeCodes).where(eq(emailChangeCodes.accountId, accountId));
    throw exists ? tooManyAttempts() : invalidCode();
  }
  if (row.expiresAt <= now) throw new ApiError(400, 'code_expired', 'Срок действия кода истёк. Запросите новый', 'account.codeExpired');
  if (!safeEqual(row.codeHash, hashLoginCode(input.code, row.newEmailHash, config.emailHashKey))) throw invalidCode();
  // Почта была занята (или на неё ждал код другого аккаунта) уже на шаге 1: говорим об этом только тому, кто ввёл верный код
  if (!row.deliverable) {
    await db.delete(emailChangeCodes).where(eq(emailChangeCodes.accountId, accountId));
    throw mailTaken();
  }

  try {
    await db.transaction(async (tx) => {
      await tx.delete(emailChangeCodes).where(eq(emailChangeCodes.accountId, accountId));
      // Почту могли занять, пока шло письмо
      const [owner] = await tx.select({ id: accounts.id }).from(accounts).where(eq(accounts.emailHash, row.newEmailHash));
      if (owner && owner.id !== accountId) throw mailTaken();
      await tx.update(accounts).set({ emailHash: row.newEmailHash, emailEncrypted: row.newEmailEncrypted }).where(eq(accounts.id, accountId));
    });
  } catch (error) {
    // Два одновременных подтверждения одного адреса: второе упирается в уникальный индекс — это тоже «почта занята»
    if (isUniqueViolation(error)) throw mailTaken();
    throw error;
  }
  // Коды удаления и «задать пароль», отправленные на старую почту, больше не действуют
  await db.delete(accountCodes).where(eq(accountCodes.accountId, accountId));
  return endOtherSessions(db, session);
}


// Уборка: просроченные заявки на смену почты (вместе с зашифрованной новой почтой) не должны лежать в базе
export async function purgeExpiredMailChanges(db: Db, now: Date): Promise<void> {
  await db.delete(emailChangeCodes).where(lt(emailChangeCodes.expiresAt, now));
  await db.delete(accountCodes).where(lt(accountCodes.expiresAt, now));
}

export async function changePassword(db: Db, session: Session, input: PasswordChangeRequest): Promise<number> {
  await checkCurrentPassword(db, session.accountId, input.currentPassword);
  if (input.newPassword === input.currentPassword) {
    throw new ApiError(400, 'same_password', 'Новый пароль совпадает с текущим', 'account.samePassword');
  }
  await db.update(accounts).set({ passwordHash: await hashPassword(input.newPassword) }).where(eq(accounts.id, session.accountId));
  // Ждущие коды (удаление, смена почты), запрошенные со старым паролем, больше не действуют
  await db.delete(accountCodes).where(eq(accountCodes.accountId, session.accountId));
  await db.delete(emailChangeCodes).where(eq(emailChangeCodes.accountId, session.accountId));
  // Остальные устройства выходят; это устройство остаётся
  return endOtherSessions(db, session);
}

// ---------- Коды на свою почту: удаление аккаунта и «задать пароль» ----------

type Purpose = (typeof ACCOUNT_CODE_PURPOSES)[number];

// Код привязан к аккаунту и действию: код удаления не подойдёт для пароля и наоборот
const purposeSalt = (accountId: string, purpose: Purpose) => `${purpose}:${accountId}`;

async function sendAccountCode(deps: AuthDeps, accountId: string, purpose: Purpose): Promise<{ devCode?: string }> {
  const { db, config } = deps;
  const now = new Date();
  const email = (await getOwnEmail(db, config, accountId)).email;
  if (!email) throw new ApiError(403, 'forbidden', 'Доступно только после регистрации', 'account.registeredOnly');

  const [previous] = await db
    .select({ createdAt: accountCodes.createdAt })
    .from(accountCodes)
    .where(and(eq(accountCodes.accountId, accountId), eq(accountCodes.purpose, purpose)));
  if (previous && now.getTime() - previous.createdAt.getTime() < RESEND_COOLDOWN_MS) throw codeAlreadySent();

  const code = config.devTestAccounts && isTestLoginEmail(email) ? TEST_LOGIN_CODE : generateLoginCode();
  const row = {
    accountId,
    purpose,
    codeHash: hashLoginCode(code, purposeSalt(accountId, purpose), config.emailHashKey),
    attempts: 0,
    expiresAt: new Date(now.getTime() + CODE_TTL_MS),
    createdAt: now,
  };
  await db.insert(accountCodes).values(row).onConflictDoUpdate({ target: [accountCodes.accountId, accountCodes.purpose], set: row });
  void deps.mailer.sendLoginCode(email, code).catch(deps.onMailError);
  return config.devExposeLoginCodes ? { devCode: code } : {};
}

// Проверка кода: попытка засчитывается до сравнения (одновременные запросы не обойдут 5 попыток); верный код одноразовый
async function useAccountCode(db: Db, config: Config, accountId: string, purpose: Purpose, code: string): Promise<void> {
  const mine = and(eq(accountCodes.accountId, accountId), eq(accountCodes.purpose, purpose));
  const [row] = await db
    .update(accountCodes)
    .set({ attempts: sql`${accountCodes.attempts} + 1` })
    .where(and(mine, lt(accountCodes.attempts, CODE_MAX_ATTEMPTS)))
    .returning();
  if (!row) {
    const [exists] = await db.select({ accountId: accountCodes.accountId }).from(accountCodes).where(mine);
    throw exists ? tooManyAttempts() : invalidCode();
  }
  if (row.expiresAt <= new Date()) throw new ApiError(400, 'code_expired', 'Срок действия кода истёк. Запросите новый', 'account.codeExpired');
  if (!safeEqual(row.codeHash, hashLoginCode(code, purposeSalt(accountId, purpose), config.emailHashKey))) throw invalidCode();
  await db.delete(accountCodes).where(mine);
}

async function hasPassword(db: Db, accountId: string): Promise<boolean> {
  const [account] = await db.select({ passwordHash: accounts.passwordHash }).from(accounts).where(eq(accounts.id, accountId));
  return Boolean(account?.passwordHash);
}

// «Задать пароль», шаг 1: только для аккаунта без пароля — код на свою почту
export async function startPasswordSetup(deps: AuthDeps, accountId: string): Promise<{ devCode?: string }> {
  if (await hasPassword(deps.db, accountId)) {
    throw new ApiError(400, 'validation_error', 'Пароль уже задан — используйте «Изменение пароля»', 'account.passwordAlreadySet');
  }
  return sendAccountCode(deps, accountId, 'set_password');
}

// «Задать пароль», шаг 2: код и новый пароль; затем другие устройства выходят
export async function finishPasswordSetup(deps: AuthDeps, session: Session, input: PasswordSetupRequest): Promise<number> {
  const { db, config } = deps;
  if (await hasPassword(db, session.accountId)) {
    throw new ApiError(400, 'validation_error', 'Пароль уже задан — используйте «Изменение пароля»', 'account.passwordAlreadySet');
  }
  await useAccountCode(db, config, session.accountId, 'set_password', input.code);
  // Записываем только если пароля всё ещё нет (два одновременных запроса не перезапишут друг друга)
  const updated = await db
    .update(accounts)
    .set({ passwordHash: await hashPassword(input.newPassword) })
    .where(and(eq(accounts.id, session.accountId), isNull(accounts.passwordHash)))
    .returning({ id: accounts.id });
  if (updated.length === 0) throw new ApiError(400, 'validation_error', 'Пароль уже задан — используйте «Изменение пароля»', 'account.passwordAlreadySet');
  await db.delete(accountCodes).where(eq(accountCodes.accountId, session.accountId));
  return endOtherSessions(db, session);
}

// Удаление, шаг 1: текущий пароль (если он у аккаунта есть) → код на свою почту
export async function startAccountDeletion(deps: AuthDeps, accountId: string, input: AccountDeleteStartRequest): Promise<{ devCode?: string }> {
  if (await hasPassword(deps.db, accountId)) await checkCurrentPassword(deps.db, accountId, input.password ?? '');
  return sendAccountCode(deps, accountId, 'delete');
}

// Удаление, шаг 2: без верного кода аккаунт не удаляется. Гостю без почты код прислать некуда — он удаляется сразу
export async function confirmAccountDeletion(deps: AuthDeps & MediaDeps, accountId: string, input: AccountDeleteRequest): Promise<void> {
  const { db, config } = deps;
  const { email } = await getOwnEmail(db, config, accountId);
  if (email) {
    if (!input.code) throw invalidCode();
    await useAccountCode(db, config, accountId, 'delete', input.code);
  }
  await deleteAccount(deps, accountId);
}

// Для тестов: сбросить счётчики попыток между проверками
export function resetCredentialAttempts(): void {
  passwordAttempts.clear();
  probes.clear();
}
