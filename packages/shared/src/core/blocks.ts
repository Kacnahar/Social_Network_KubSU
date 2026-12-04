import { z } from 'zod';
import { roleSchema } from './roles';

// Блокировка пользователей. Действует в обе стороны: заблокированный и заблокировавший не видят друг друга нигде.
// Заблокированный не узнаёт о блокировке: мой профиль для него — «Пользователь не найден».

export const BLOCKED_PAGE_SIZE = 20;
// Не больше блокировок и разблокировок в минуту
export const BLOCKS_PER_MINUTE = 30;

export const blockedItemSchema = z.object({
  profileId: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  role: roleSchema,
  username: z.string().nullable(),
  blockedAt: z.iso.datetime(),
});
export type BlockedItem = z.infer<typeof blockedItemSchema>;

export const blockedPageSchema = z.object({
  // Новые блокировки сверху
  items: z.array(blockedItemSchema),
  nextCursor: z.string().nullable(),
  // Сколько всего заблокировано — для «Заблокированные (N)»
  total: z.number().int(),
});
export type BlockedPage = z.infer<typeof blockedPageSchema>;

export const blockResponseSchema = z.object({ blocked: z.boolean() });
export type BlockResponse = z.infer<typeof blockResponseSchema>;
