// `pnpm db:seed` (в apps/server): ТОЛЬКО локальная база разработки. Удаляет всех пользователей вместе со всем, что с ними
// связано (профили, посты, лайки, друзья, истории, форум, сеансы, фото…), и заводит заново тестовые аккаунты
// 1@–4@mail.ru с паролем 00000000 (кто есть кто — src/core/devAccounts.ts).
//
// Защита: не запускается с DATABASE_URL (внешняя база) и в продакшене; не запускается, пока работает сервер разработки
// (встроенную базу нельзя открывать двумя программами сразу — она портится).

import { createConnection } from 'node:net';
import { sql } from 'drizzle-orm';
import { loadConfig } from '../config';
import { deleteAccount } from '../core/account';
import { DEV_PEOPLE, ensureDevTestAccounts } from '../core/devAccounts';
import { DiskMediaStorage, MemoryMediaStorage } from '../core/media/storage';
import { createDb } from './client';
import { accounts, emailLoginCodes } from './schema';

const config = loadConfig();

if (config.env === 'production' || config.database.kind !== 'embedded' || !config.database.dataDir) {
  console.error('Сид работает только с локальной базой разработки (без DATABASE_URL, не в продакшене). Ничего не изменено.');
  process.exit(1);
}

const serverRunning = await new Promise<boolean>((resolve) => {
  const socket = createConnection({ host: '127.0.0.1', port: config.port });
  socket.once('connect', () => {
    socket.destroy();
    resolve(true);
  });
  socket.once('error', () => resolve(false));
});
if (serverRunning) {
  console.error(`Сервер разработки работает (порт ${config.port}). Остановите его и запустите сид снова. Ничего не изменено.`);
  process.exit(1);
}

const { db, close } = await createDb(config.database);
const media = config.mediaDir ? new DiskMediaStorage(config.mediaDir) : new MemoryMediaStorage();

// 1. Удаляем всех: тем же путём, что «Удалить аккаунт» (каскадом уходит всё связанное, фото — с диска)
const everyone = await db.select({ id: accounts.id }).from(accounts);
for (const { id } of everyone) await deleteAccount({ db, media }, id);
// Ожидающие подтверждения регистрации и входы — тоже
await db.delete(emailLoginCodes);
console.log(`Удалено аккаунтов: ${everyone.length}`);

// Проверка, что «висящих» записей не осталось: показываем все непустые таблицы (служебные — коды приглашения,
// расписание комнат, события Афиши — к пользователям не привязаны и остаются)
type Rows<T> = { rows: T[] };
const tables = (await db.execute(
  sql`select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by table_name`,
)) as unknown as Rows<{ table_name: string }>;
const nonEmpty: string[] = [];
for (const { table_name: table } of tables.rows) {
  const result = (await db.execute(sql`select count(*)::int as count from ${sql.identifier(table)}`)) as unknown as Rows<{ count: number }>;
  const count = result.rows[0]?.count ?? 0;
  if (count > 0) nonEmpty.push(`${table}: ${count}`);
}
console.log(`Непустые таблицы после очистки: ${nonEmpty.length ? nonEmpty.join(', ') : 'нет'}`);

// 2. Заводим тестовые аккаунты заново
await ensureDevTestAccounts(db, config, new Date());
for (const [email, person] of Object.entries(DEV_PEOPLE)) console.log(`  ${email} — ${person.firstName} ${person.lastName}, ${person.role}, @${person.username}`);
console.log('Готово. Пароль у всех: 00000000. Запустите сервер: pnpm dev:server');

await close();
