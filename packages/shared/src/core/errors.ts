import { z } from 'zod';

export const ERROR_CODES = [
  'validation_error',
  'invalid_invite',
  'invalid_code',
  'too_many_requests',
  'unauthorized',
  'forbidden',
  'profile_required',
  'username_taken',
  'private_account',
  'media_invalid',
  'media_too_large',
  'payload_too_large',
  'nickname_invalid',
  'nickname_taken',
  'nickname_change_too_soon',
  'push_unavailable',
  'room_not_open',
  'room_blocked',
  'vote_in_progress',
  'vote_cooldown',
  'vote_not_possible',
  'voice_unavailable',
  'gifs_unavailable',
  'nickname_required',
  'account_banned',
  'not_found',
  'wrong_password',
  'no_password',
  'same_password',
  'mail_taken',
  'same_mail',
  'code_expired',
  'ad_contact_required',
  'internal_error',
  // В закрытую тему форума писать нельзя
  'forum_topic_closed',
  // Событие Афиши уже прошло (или уже началось — для напоминания)
  'event_ended',
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

// Подстановки в текст ошибки: числа и строки
export const errorParamsSchema = z.record(z.string(), z.union([z.string(), z.number()]));
export type ErrorParams = z.infer<typeof errorParamsSchema>;

export const errorResponseSchema = z.object({
  error: z.object({
    code: z.enum(ERROR_CODES),
    message: z.string(),
    key: z.string().optional(),
    params: errorParamsSchema.optional(),
  }),
});
export type ErrorResponse = z.infer<typeof errorResponseSchema>;
