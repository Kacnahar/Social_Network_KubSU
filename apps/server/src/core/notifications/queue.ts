// Очередь отправки push. Redis в проекте нет, поэтому очередь — таблица push_jobs в той же базе:
// notify() только кладёт задание (запрос пользователя не ждёт сервисы Apple, Google и браузеров),
// фоновый обработчик раз в пару секунд забирает задания, отправляет и при ошибке повторяет с растущей паузой.

import { and, eq, inArray, isNotNull, isNull, lte, or } from 'drizzle-orm';
import type { Db } from '../../db/client';
import { accounts, pushJobs, pushSubscriptions } from '../../db/schema';
import { isBanned } from '../account';
import type { NativePushGateway, PushGateway } from '../push/service';

export type PushQueueDeps = {
  db: Db;
  web: PushGateway | null;
  native: NativePushGateway | null;
  onError: (error: unknown) => void;
};

const BATCH = 50;
const LOCK_MS = 60_000;
const MAX_ATTEMPTS = 5;
const WEB_TTL_SECONDS = 24 * 60 * 60;
const INTERVAL_MS = 2_000;
// Пауза перед повтором: 30 с, 1 мин, 2 мин, 4 мин
const retryDelayMs = (attempts: number) => 30_000 * 2 ** Math.max(0, attempts - 1);

// Обработать готовые задания один раз. Возвращает, сколько заданий взято
export async function processPushJobs(deps: PushQueueDeps, now: Date): Promise<number> {
  const { db } = deps;
  const ready = and(lte(pushJobs.nextAttemptAt, now), or(isNull(pushJobs.lockedUntil), lte(pushJobs.lockedUntil, now)));
  const candidates = await db.select({ id: pushJobs.id }).from(pushJobs).where(ready).orderBy(pushJobs.nextAttemptAt).limit(BATCH);
  if (candidates.length === 0) return 0;
  // Забираем под «замок» на минуту: второй обработчик (если сервер запущен в нескольких копиях) эти задания не возьмёт
  const jobs = await db
    .update(pushJobs)
    .set({ lockedUntil: new Date(now.getTime() + LOCK_MS) })
    .where(and(inArray(pushJobs.id, candidates.map((row) => row.id)), ready))
    .returning();

  for (const job of jobs) {
    try {
      const outcome = await deliver(deps, job.accountId, job.payload, now);
      if (outcome === 'retry' && job.attempts + 1 < MAX_ATTEMPTS) {
        await db
          .update(pushJobs)
          .set({ attempts: job.attempts + 1, lockedUntil: null, nextAttemptAt: new Date(now.getTime() + retryDelayMs(job.attempts + 1)) })
          .where(eq(pushJobs.id, job.id));
      } else {
        await db.delete(pushJobs).where(eq(pushJobs.id, job.id));
      }
    } catch (error) {
      deps.onError(error);
      await db
        .update(pushJobs)
        .set({ attempts: job.attempts + 1, lockedUntil: null, nextAttemptAt: new Date(now.getTime() + retryDelayMs(job.attempts + 1)) })
        .where(eq(pushJobs.id, job.id));
      if (job.attempts + 1 >= MAX_ATTEMPTS) await db.delete(pushJobs).where(eq(pushJobs.id, job.id));
    }
  }
  return jobs.length;
}

type Payload = (typeof pushJobs.$inferSelect)['payload'];

// 'done' — хотя бы одно устройство получило или устройств нет; 'retry' — все попытки упали с ошибкой
async function deliver(deps: PushQueueDeps, accountId: string, payload: Payload, now: Date): Promise<'done' | 'retry'> {
  const { db } = deps;
  const [account] = await db.select({ status: accounts.status, bannedUntil: accounts.bannedUntil }).from(accounts).where(eq(accounts.id, accountId));
  if (!account || isBanned(account, now)) return 'done';
  // Только устройства с живым сеансом (старые записи без сеанса — нет: после выхода push приходить не должен)
  const devices = await db
    .select()
    .from(pushSubscriptions)
    .where(and(eq(pushSubscriptions.accountId, accountId), isNotNull(pushSubscriptions.sessionId)));
  if (devices.length === 0) return 'done';

  let sent = 0;
  let failed = 0;
  const gone: string[] = [];

  const web = devices.filter((device) => device.kind === 'webpush' && device.p256dh && device.auth);
  if (deps.web && web.length > 0) {
    const message = { title: payload.title, body: payload.body, url: payload.url };
    const results = await Promise.allSettled(
      web.map((device) => deps.web!.send({ endpoint: device.endpoint, p256dh: device.p256dh!, auth: device.auth! }, message, WEB_TTL_SECONDS)),
    );
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        failed += 1;
        deps.onError(result.reason);
      } else if (result.value === 'gone') gone.push(web[index]!.endpoint);
      else sent += 1;
    });
  }

  const phones = devices.filter((device) => device.kind === 'expo');
  if (deps.native && phones.length > 0) {
    const results = await deps.native.send(
      phones.map((device) => ({ token: device.endpoint, title: payload.title, body: payload.nativeBody, url: payload.nativeUrl ?? '/notifications' })),
    );
    results.forEach((result, index) => {
      if (result === 'gone') gone.push(phones[index]!.endpoint);
      else if (result === 'sent') sent += 1;
      else failed += 1;
    });
  }

  // Токены, которые сервис назвал недействительными, удаляем
  if (gone.length > 0) await db.delete(pushSubscriptions).where(inArray(pushSubscriptions.endpoint, gone));
  return sent === 0 && failed > 0 ? 'retry' : 'done';
}

export function startPushQueue(deps: PushQueueDeps): () => void {
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      // Пока есть полная пачка — берём следующую сразу
      while ((await processPushJobs(deps, new Date())) === BATCH);
    } catch (error) {
      deps.onError(error);
    } finally {
      running = false;
    }
  };
  const timer = setInterval(() => void tick(), INTERVAL_MS);
  return () => clearInterval(timer);
}
