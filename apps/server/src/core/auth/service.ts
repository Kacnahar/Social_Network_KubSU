import { normalizeInviteCode, type AuthPasswordLoginRequest, type AuthStartRequest, type AuthVerifyRequest } from '@app/shared';
import { and, eq, gt, isNull, lt, or, sql } from 'drizzle-orm';
import type { Config } from '../../config';
import {
  encryptEmail,
  generateLoginCode,
  generateSessionToken,
  hashEmail,
  hashLoginCode,
  hashSessionToken,
  safeEqual,
} from '../crypto';
import type { Db, DbOrTx } from '../../db/client';
import { accounts, emailLoginCodes, inviteCodes, sessions } from '../../db/schema';
import { hashPassword, verifyPassword } from '../password';
import { ApiError, invalidCode, invalidInvite, unauthorized } from '../errors';
import { createAccount, findAccountIdByEmailHash } from '../identity';
import type { Mailer } from '../mailer';

const LOGIN_CODE_TTL_MS = 10 * 60 * 1000;
const LOGIN_CODE_RESEND_COOLDOWN_MS = 60 * 1000;
const LOGIN_CODE_MAX_ATTEMPTS = 5;
const SESSION_TTL_MS = 90 * 24 * 60 * 60 * 1000;

export type AuthDeps = {
  db: Db;
  config: Config;
  mailer: Mailer;
  onMailError: (error: unknown) => void;
};

const inviteIsUsable = (now: Date) =>
  and(
    lt(inviteCodes.usedCount, inviteCodes.maxUses),
    or(isNull(inviteCodes.expiresAt), gt(inviteCodes.expiresAt, now)),
  );

async function findUsableInviteId(db: DbOrTx, rawCode: string, now: Date): Promise<string | null> {
  const [invite] = await db
    .select({ id: inviteCodes.id })
    .from(inviteCodes)
    .where(and(eq(inviteCodes.code, normalizeInviteCode(rawCode)), inviteIsUsable(now)));
  return invite?.id ?? null;
}

export async function startLogin(deps: AuthDeps, input: AuthStartRequest): Promise<{ devCode?: string }> {
  const { db, config } = deps;
  const now = new Date();
  const emailHash = hashEmail(input.email, config.emailHashKey);

  const [previous] = await db
    .select({ createdAt: emailLoginCodes.createdAt })
    .from(emailLoginCodes)
    .where(eq(emailLoginCodes.emailHash, emailHash));
  if (previous && now.getTime() - previous.createdAt.getTime() < LOGIN_CODE_RESEND_COOLDOWN_MS) {
    throw new ApiError(429, 'too_many_requests', 'Код уже отправлен. Попробуйте через минуту');
  }

  let inviteCodeId: string | null = null;
  let deliverable: boolean;
  if (input.inviteCode !== undefined) {
    inviteCodeId = await findUsableInviteId(db, input.inviteCode, now);
    if (!inviteCodeId) throw invalidInvite();
    deliverable = true;
  } else {
    // Вход без приглашения: письмо уходит только если аккаунт есть, но ответ всегда одинаковый
    deliverable = (await findAccountIdByEmailHash(db, emailHash)) !== null;
  }

  const code = generateLoginCode();
  // Пароль превращаем в хеш сразу: в базе ожидания подтверждения тоже нет самого пароля
  const passwordHash = inviteCodeId && input.password ? await hashPassword(input.password) : null;
  const row = {
    emailHash,
    passwordHash,
    isGraduate: inviteCodeId ? (input.isGraduate ?? false) : false,
    codeHash: hashLoginCode(code, emailHash, config.emailHashKey),
    inviteCodeId,
    deliverable,
    attempts: 0,
    expiresAt: new Date(now.getTime() + LOGIN_CODE_TTL_MS),
    createdAt: now,
  };
  await db.insert(emailLoginCodes).values(row).onConflictDoUpdate({ target: emailLoginCodes.emailHash, set: row });

  if (!deliverable) return {};
  // Не ждём отправки, чтобы по времени ответа нельзя было понять, есть ли аккаунт
  void deps.mailer.sendLoginCode(input.email, code).catch(deps.onMailError);
  return config.devExposeLoginCodes ? { devCode: code } : {};
}

export async function verifyLogin(deps: AuthDeps, input: AuthVerifyRequest): Promise<{ token: string }> {
  const { db, config } = deps;
  const now = new Date();
  const emailHash = hashEmail(input.email, config.emailHashKey);

  const [row] = await db.select().from(emailLoginCodes).where(eq(emailLoginCodes.emailHash, emailHash));
  if (!row) throw invalidCode();

  const codeMatches = safeEqual(row.codeHash, hashLoginCode(input.code, emailHash, config.emailHashKey));
  const usable = row.deliverable && row.expiresAt > now && row.attempts < LOGIN_CODE_MAX_ATTEMPTS;
  if (!codeMatches || !usable) {
    await db
      .update(emailLoginCodes)
      .set({ attempts: sql`${emailLoginCodes.attempts} + 1` })
      .where(eq(emailLoginCodes.emailHash, emailHash));
    throw invalidCode();
  }

  const token = generateSessionToken();
  await db.transaction(async (tx) => {
    await tx.delete(emailLoginCodes).where(eq(emailLoginCodes.emailHash, emailHash));

    let accountId = await findAccountIdByEmailHash(tx, emailHash);
    if (!accountId) {
      if (!row.inviteCodeId) throw invalidCode();
      const [consumed] = await tx
        .update(inviteCodes)
        .set({ usedCount: sql`${inviteCodes.usedCount} + 1` })
        .where(and(eq(inviteCodes.id, row.inviteCodeId), inviteIsUsable(now)))
        .returning({ id: inviteCodes.id, role: inviteCodes.role });
      if (!consumed) throw invalidInvite();
      accountId = await createAccount(tx, {
        emailHash,
        emailEncrypted: encryptEmail(input.email, config.emailEncryptionKey),
        inviteCodeId: consumed.id,
        role: consumed.role,
        now,
        passwordHash: row.passwordHash,
        isGraduate: row.isGraduate,
      });
    }

    await tx.insert(sessions).values({
      tokenHash: hashSessionToken(token),
      accountId,
      expiresAt: new Date(now.getTime() + SESSION_TTL_MS),
      createdAt: now,
    });
  });

  // Разработка: тестовые аккаунты получают пароль 00000000 сразу после создания (подробнее — seedDevPasswords)
  if (config.devExposeLoginCodes && (DEV_TEST_EMAILS as readonly string[]).includes(input.email)) await seedDevPasswords(db, config);

  return { token };
}

// Вход по почте и паролю. Любая ошибка (нет аккаунта, нет пароля у аккаунта, неверный пароль) отвечает одинаково,
// а проверка пароля всегда занимает одно и то же время. Попыток на одну почту — не больше 10 за 10 минут
const PASSWORD_WINDOW_MS = 10 * 60 * 1000;
const PASSWORD_MAX_ATTEMPTS = 10;
const attemptsByEmail = new Map<string, { count: number; since: number }>();

export async function loginWithPassword(deps: AuthDeps, input: AuthPasswordLoginRequest): Promise<{ token: string }> {
  const { db, config } = deps;
  const now = new Date();
  const emailHash = hashEmail(input.email, config.emailHashKey);

  const entry = attemptsByEmail.get(emailHash);
  if (entry && now.getTime() - entry.since < PASSWORD_WINDOW_MS && entry.count >= PASSWORD_MAX_ATTEMPTS) {
    throw new ApiError(429, 'too_many_requests', 'Слишком много попыток. Попробуйте через несколько минут');
  }

  const [account] = await db.select({ id: accounts.id, passwordHash: accounts.passwordHash }).from(accounts).where(eq(accounts.emailHash, emailHash));
  const ok = await verifyPassword(input.password, account?.passwordHash ?? null);
  if (!account || !ok) {
    const fresh = !entry || now.getTime() - entry.since >= PASSWORD_WINDOW_MS;
    attemptsByEmail.set(emailHash, { count: fresh ? 1 : entry.count + 1, since: fresh ? now.getTime() : entry.since });
    throw new ApiError(401, 'unauthorized', 'Неверная почта или пароль');
  }
  attemptsByEmail.delete(emailHash);

  const token = generateSessionToken();
  await db.insert(sessions).values({ tokenHash: hashSessionToken(token), accountId: account.id, expiresAt: new Date(now.getTime() + SESSION_TTL_MS), createdAt: now });
  return { token };
}

// Только для разработки: тестовым аккаунтам 1@, 2@, 3@mail.ru ставим пароль 00000000, если у них его ещё нет
export const DEV_TEST_EMAILS = ['1@mail.ru', '2@mail.ru', '3@mail.ru'] as const;
export async function seedDevPasswords(db: Db, config: Config): Promise<void> {
  const hash = await hashPassword('00000000');
  for (const email of DEV_TEST_EMAILS) {
    await db
      .update(accounts)
      .set({ passwordHash: hash })
      .where(and(eq(accounts.emailHash, hashEmail(email, config.emailHashKey)), isNull(accounts.passwordHash)));
  }
}

export type Session = { sessionId: string; accountId: string };

export async function authenticate(db: Db, authorizationHeader: string | undefined): Promise<Session> {
  const token = authorizationHeader?.match(/^Bearer (.+)$/)?.[1];
  if (!token) throw unauthorized();
  const [session] = await db
    .select({ sessionId: sessions.id, accountId: sessions.accountId })
    .from(sessions)
    .where(and(eq(sessions.tokenHash, hashSessionToken(token)), gt(sessions.expiresAt, new Date())));
  if (!session) throw unauthorized();
  return session;
}

export async function endSession(db: Db, sessionId: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.id, sessionId));
}
