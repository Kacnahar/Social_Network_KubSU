import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildApp } from './app';
import { loadConfig, type Config, type VapidConfig } from './config';
import { startMaintenance } from './maintenance';
import { createDb } from './db/client';
import { seedDevPasswords } from './core/auth/service';
import { ensureDevTestAccounts } from './core/devAccounts';
import { createInviteCode } from './core/invites';
import { startBackgroundJobs } from './modules/rooms/jobs';
import { createGifsRuProvider } from './core/gifs/gifsru';
import { ConsoleMailer } from './core/mailer';
import { DiskMediaStorage, MemoryMediaStorage } from './core/media/storage';
import { createWebPushGateway, generateVapidKeys } from './core/push/service';
import { createExpoPushGateway } from './core/push/expo';
import { startPushQueue } from './core/notifications/queue';
import { seedDevEvents } from './modules/events/service';
import { seedDevForum } from './modules/forum/seed';
import { ensureDevLiveSlot } from './modules/rooms/schedule/service';
import { createLiveKitGateway } from './modules/rooms/voice/gateway';
import { createMemoryBus, createRedisBus } from './core/realtime/bus';

// Секреты (например, GIFS_RU_API_KEY) читаются из файла apps/server/.env, если он есть; в git он не попадает
if (existsSync('.env')) process.loadEnvFile('.env');

const config = loadConfig();

if (config.env === 'production') {
  // Письма-заглушки печатают почту и код в журнал — в продакшене это недопустимо
  throw new Error('Почтовый сервис ещё не подключён: запуск в продакшене невозможен');
}

// При разработке ключи для push создаются один раз и лежат рядом с локальной базой
function loadDevVapid(current: Config): VapidConfig | null {
  if (current.vapid) return current.vapid;
  if (current.database.kind !== 'embedded' || !current.database.dataDir) return null;
  const path = join(dirname(current.database.dataDir), 'vapid.json');
  if (!existsSync(path)) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, JSON.stringify(generateVapidKeys()), { mode: 0o600 });
  }
  const keys = JSON.parse(readFileSync(path, 'utf8')) as { publicKey: string; privateKey: string };
  return { ...keys, subject: current.vapidSubject };
}

const { db } = await createDb(config.database);

if (config.devSeedInviteCode) {
  await createInviteCode(db, { code: config.devSeedInviteCode, label: 'Разработка: студент', maxUses: 1000, role: 'student' });
  await createInviteCode(db, { code: 'TEACHER-2026', label: 'Разработка: преподаватель', maxUses: 1000, role: 'teacher' });
  await createInviteCode(db, { code: 'GUEST-2026', label: 'Разработка: гость', maxUses: 1000, role: 'guest' });
}

if (config.devTestAccounts) await ensureDevTestAccounts(db, config, new Date());
// Для разработки: тестовым аккаунтам 1@–4@mail.ru — ещё и пароль 00000000 (только там, где тестовые аккаунты разрешены)
if (config.devTestAccounts) await seedDevPasswords(db, config);


const vapid = loadDevVapid(config);
const push = vapid ? createWebPushGateway(vapid) : null;
const mailer = new ConsoleMailer((message) => app.log.info(message));
const voice = config.voice ? createLiveKitGateway(config.voice) : null;
const media = config.mediaDir ? new DiskMediaStorage(config.mediaDir) : new MemoryMediaStorage();
const gifs = config.gifsRuApiKey ? createGifsRuProvider(config.gifsRuApiKey) : null;
// Живые события личных сообщений: Redis, если задан REDIS_URL (несколько серверов), иначе — в памяти процесса
const bus = config.redisUrl ? await createRedisBus(config.redisUrl, (error) => console.error('redis:', error instanceof Error ? error.message : error)) : createMemoryBus();
const app = await buildApp({ config, db, mailer, push, voice, media, gifs, bus });
if (!gifs) app.log.warn('GIFS_RU_API_KEY не задан: окно GIF будет отвечать «недоступно»');

await startBackgroundJobs({ db, schedule: config.schedule, push, voice, onError: (error) => app.log.error(error) });
if (config.devLiveSlot) await ensureDevLiveSlot(db, new Date());
// Для разработки: тестовые события афиши, если афиша пуста
if (config.devLiveSlot) await seedDevEvents(db, new Date());
// Для разработки: несколько тем форума, если он пуст (после тестовых аккаунтов — они авторы)
if (config.devLiveSlot) await seedDevForum(db, new Date());
startMaintenance({ db, media }, (error) => app.log.error(error));
// Очередь push уведомлений соцсети (браузер и телефоны)
const native = config.nativePush ? createExpoPushGateway(config.nativePush.accessToken) : null;
// В журнал — только код и текст ошибки: ошибки служб push содержат адрес подписки или ответ службы
const pushError = (error: unknown) => {
  const { statusCode, message } = (error ?? {}) as { statusCode?: unknown; message?: unknown };
  app.log.error({ statusCode: typeof statusCode === 'number' ? statusCode : undefined }, `push: ${typeof message === 'string' ? message.slice(0, 200) : 'ошибка отправки'}`);
};
startPushQueue({ db, web: push, native, onError: pushError });

try {
  await app.listen({ host: config.host, port: config.port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
