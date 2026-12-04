import { defineConfig } from 'drizzle-kit';

// ТОЛЬКО для разработки: просмотр локальной базы в Drizzle Studio (`pnpm db:studio` в apps/server).
// Открывается КОПИЯ базы (.data/pglite-view), а не рабочая .data/pglite: со встроенной базой одновременно может
// работать только одна программа, и просмотр рабочей папки при запущенном сервере может её испортить.
export default defineConfig({
  dialect: 'postgresql',
  driver: 'pglite',
  schema: './src/db/schema/index.ts',
  dbCredentials: { url: './.data/pglite-view' },
});
