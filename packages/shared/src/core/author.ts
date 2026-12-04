import { z } from 'zod';
import { roleSchema } from './roles';

// Автор записи в любом модуле — всегда открытый профиль. Ника комнат здесь не бывает.
export const authorSchema = z.object({
  profileId: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  role: roleSchema,
});
export type Author = z.infer<typeof authorSchema>;
