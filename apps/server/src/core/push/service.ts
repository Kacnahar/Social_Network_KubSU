import { can, type Capability, type PushDeviceRegisterRequest, type PushMessage, type PushSubscribeRequest } from '@app/shared';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { generateVAPIDKeys, sendNotification } from 'web-push';
import type { VapidConfig } from '../../config';
import type { Db } from '../../db/client';
import { accounts, pushSubscriptions } from '../../db/schema';
import { isBanned } from '../account';
import { ApiError } from '../errors';

export type PushTarget = { endpoint: string; p256dh: string; auth: string };

export interface PushGateway {
  readonly publicKey: string;
  // gone — подписка больше не существует, её нужно удалить
  send(target: PushTarget, message: PushMessage, ttlSeconds: number): Promise<'sent' | 'gone'>;
}

// Сервер сам обращается по адресу из подписки, поэтому принимаем только известные push-сервисы браузеров
const ALLOWED_PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^updates\.push\.services\.mozilla\.com$/,
  /^[a-z0-9-]+\.push\.apple\.com$/,
  /^[a-z0-9-]+\.notify\.windows\.com$/,
];

export function isAllowedPushEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);
    return (
      url.protocol === 'https:' &&
      url.port === '' &&
      url.username === '' &&
      ALLOWED_PUSH_HOSTS.some((pattern) => pattern.test(url.hostname))
    );
  } catch {
    return false;
  }
}

export async function saveSubscription(db: Db, accountId: string, sessionId: string, input: PushSubscribeRequest): Promise<void> {
  if (!isAllowedPushEndpoint(input.endpoint)) {
    throw new ApiError(400, 'validation_error', 'Этот браузер не поддерживается для напоминаний', 'push.browserUnsupported');
  }
  const row = {
    accountId,
    sessionId,
    kind: 'webpush' as const,
    platform: 'web' as const,
    endpoint: input.endpoint,
    p256dh: input.keys.p256dh,
    auth: input.keys.auth,
    createdAt: new Date(),
  };
  // Один браузер — одна подписка: если в нём вошли под другим аккаунтом, подписка переезжает к нему
  await db.insert(pushSubscriptions).values(row).onConflictDoUpdate({ target: pushSubscriptions.endpoint, set: row });
  await keepNewestDevices(db, accountId);
}

// Не больше 10 устройств на аккаунт: лишние (самые старые) удаляем — иначе выдуманные адреса раздували бы рассылку
export const MAX_PUSH_DEVICES = 10;
async function keepNewestDevices(db: Db, accountId: string): Promise<void> {
  const rows = await db
    .select({ id: pushSubscriptions.id })
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.accountId, accountId))
    .orderBy(desc(pushSubscriptions.createdAt), desc(pushSubscriptions.id));
  const extra = rows.slice(MAX_PUSH_DEVICES).map((row) => row.id);
  if (extra.length > 0) await db.delete(pushSubscriptions).where(inArray(pushSubscriptions.id, extra));
}

export async function removeSubscription(db: Db, accountId: string, endpoint: string): Promise<void> {
  await db
    .delete(pushSubscriptions)
    .where(and(eq(pushSubscriptions.accountId, accountId), eq(pushSubscriptions.endpoint, endpoint)));
}

// Телефон (iOS, Android): токен Expo Push. Один телефон — один токен: при входе под другим аккаунтом он переезжает
export async function saveDevice(db: Db, accountId: string, sessionId: string, input: PushDeviceRegisterRequest): Promise<void> {
  const row = { accountId, sessionId, kind: 'expo' as const, platform: input.platform, endpoint: input.token, p256dh: null, auth: null, createdAt: new Date() };
  await db.insert(pushSubscriptions).values(row).onConflictDoUpdate({ target: pushSubscriptions.endpoint, set: row });
  await keepNewestDevices(db, accountId);
}

export async function removeDevice(db: Db, accountId: string, token: string): Promise<void> {
  await db
    .delete(pushSubscriptions)
    .where(and(eq(pushSubscriptions.accountId, accountId), eq(pushSubscriptions.endpoint, token), eq(pushSubscriptions.kind, 'expo')));
}

// Push на телефоны идёт через Expo Push (дальше — APNs у Apple и FCM у Google)
export type NativePushMessage = { token: string; title: string; body: string; url: string };
export interface NativePushGateway {
  // На каждое сообщение: отправлено / токен больше не действует (удалить) / ошибка (повторить позже)
  send(messages: NativePushMessage[]): Promise<('sent' | 'gone' | 'error')[]>;
}

export function generateVapidKeys(): { publicKey: string; privateKey: string } {
  return generateVAPIDKeys();
}

export function createWebPushGateway(vapid: VapidConfig): PushGateway {
  return {
    publicKey: vapid.publicKey,
    async send(target, message, ttlSeconds) {
      try {
        await sendNotification(
          { endpoint: target.endpoint, keys: { p256dh: target.p256dh, auth: target.auth } },
          JSON.stringify(message),
          { vapidDetails: vapid, TTL: Math.max(0, Math.round(ttlSeconds)), timeout: 10_000 },
        );
        return 'sent';
      } catch (error) {
        const statusCode = (error as { statusCode?: number }).statusCode;
        if (statusCode === 404 || statusCode === 410) return 'gone';
        throw error;
      }
    },
  };
}

const SEND_BATCH_SIZE = 20;

export type BroadcastDeps = { db: Db; push: PushGateway; onError: (error: unknown) => void };

// Разослать уведомление всем подписанным, кроме забаненных. Отозванные подписки удаляются.
export async function broadcastPush(
  deps: BroadcastDeps,
  message: PushMessage,
  ttlSeconds: number,
  now: Date,
  // Если задано — только тем, чья роль это позволяет (о комнатах преподаватель и гость узнавать не должны)
  onlyWith?: Capability,
): Promise<void> {
  const rows = await deps.db
    .select({
      endpoint: pushSubscriptions.endpoint,
      p256dh: pushSubscriptions.p256dh,
      auth: pushSubscriptions.auth,
      status: accounts.status,
      bannedUntil: accounts.bannedUntil,
      role: accounts.role,
    })
    .from(pushSubscriptions)
    .innerJoin(accounts, eq(accounts.id, pushSubscriptions.accountId))
    // Напоминания комнат — только в браузер (телефоны получают уведомления соцсети через очередь)
    .where(eq(pushSubscriptions.kind, 'webpush'));
  // Здесь бан без срока тоже считается действующим
  const targets = rows
    .filter((row) => !isBanned(row, now) && (!onlyWith || can(row.role, onlyWith)))
    .flatMap((row) => (row.p256dh && row.auth ? [{ endpoint: row.endpoint, p256dh: row.p256dh, auth: row.auth }] : []));

  const gone: string[] = [];
  for (let index = 0; index < targets.length; index += SEND_BATCH_SIZE) {
    const batch = targets.slice(index, index + SEND_BATCH_SIZE);
    const results = await Promise.allSettled(batch.map((target) => deps.push.send(target, message, ttlSeconds)));
    results.forEach((result, position) => {
      if (result.status === 'rejected') deps.onError(result.reason);
      else if (result.value === 'gone') gone.push(batch[position]!.endpoint);
    });
  }
  if (gone.length > 0) await deps.db.delete(pushSubscriptions).where(inArray(pushSubscriptions.endpoint, gone));
}
