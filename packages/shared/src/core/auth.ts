import { z } from 'zod';
import { roleSchema } from './roles';

export const LOGIN_CODE_LENGTH = 6;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function normalizeInviteCode(raw: string): string {
  return raw.trim().toUpperCase();
}

// Пароль: от 8 знаков, есть буквы и цифры. Те же правила проверяют сервер и приложение
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

export function passwordError(password: string): string | null {
  if (password.length < PASSWORD_MIN) return `Минимум ${PASSWORD_MIN} символов, буквы и цифры`;
  if (password.length > PASSWORD_MAX) return `Не длиннее ${PASSWORD_MAX} символов`;
  if (!/\p{L}/u.test(password) || !/\d/.test(password)) return 'Нужны и буквы, и цифры';
  return null;
}

// Надёжность для полоски из четырёх сегментов: 0 — пусто, 1 — слабый, 2 — средний, 3 — хороший, 4 — надёжный
export function passwordStrength(password: string): 0 | 1 | 2 | 3 | 4 {
  if (password === '') return 0;
  let score = 0;
  if (password.length >= PASSWORD_MIN) score += 1;
  if (/\p{L}/u.test(password) && /\d/.test(password)) score += 1;
  if (password.length >= 12) score += 1;
  if (/\p{Lu}/u.test(password) && /\p{Ll}/u.test(password)) score += 1;
  if (/[^\p{L}\d\s]/u.test(password)) score += 1;
  return Math.max(1, Math.min(4, score)) as 1 | 2 | 3 | 4;
}

const passwordSchema = z
  .string()
  .max(PASSWORD_MAX)
  .superRefine((value, ctx) => {
    const error = passwordError(value);
    if (error) ctx.addIssue({ code: 'custom', message: error });
  });

const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(254));

export const authStartRequestSchema = z.object({
  email: emailSchema,
  // Есть код — регистрация; нет кода — вход в существующий аккаунт
  inviteCode: z.string().trim().min(1).max(64).optional(),
  // Регистрация из приложения всегда присылает пароль (сервер хранит только хеш); без него аккаунт заводится без пароля (служебные и тестовые)
  password: passwordSchema.optional(),
  isGraduate: z.boolean().optional(),
});
export type AuthStartRequest = z.infer<typeof authStartRequestSchema>;

// Вход по почте и паролю
export const authPasswordLoginRequestSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(PASSWORD_MAX),
});
export type AuthPasswordLoginRequest = z.infer<typeof authPasswordLoginRequestSchema>;

export const authStartResponseSchema = z.object({
  ok: z.literal(true),
  // Только в режиме разработки, пока не подключена отправка писем
  devCode: z.string().optional(),
});
export type AuthStartResponse = z.infer<typeof authStartResponseSchema>;

export const authVerifyRequestSchema = z.object({
  email: emailSchema,
  code: z.string().trim().regex(/^\d{6}$/),
});
export type AuthVerifyRequest = z.infer<typeof authVerifyRequestSchema>;

export const authVerifyResponseSchema = z.object({
  token: z.string(),
});
export type AuthVerifyResponse = z.infer<typeof authVerifyResponseSchema>;

export const okResponseSchema = z.object({ ok: z.literal(true) });
export type OkResponse = z.infer<typeof okResponseSchema>;

export const accountResponseSchema = z.object({
  role: roleSchema,
  status: z.enum(['active', 'banned']),
  bannedUntil: z.iso.datetime().nullable(),
  // Показывать ли раздел «Админка»; права всё равно проверяет сервер
  isAdmin: z.boolean(),
});
export type AccountResponse = z.infer<typeof accountResponseSchema>;
