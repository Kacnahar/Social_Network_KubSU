import { z } from 'zod';
import { roleSchema } from './roles';

export const LOGIN_CODE_LENGTH = 6;

// Только для разработки: тестовые аккаунты входят по этому коду. В продакшене сервер его не принимает
export const TEST_LOGIN_CODE = '0000';
export const TEST_LOGIN_EMAILS = ['1@mail.ru', '2@mail.ru', '3@mail.ru', '4@mail.ru'] as const;
export const isTestLoginEmail = (email: string): boolean => (TEST_LOGIN_EMAILS as readonly string[]).includes(email);

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function normalizeInviteCode(raw: string): string {
  return raw.trim().toUpperCase();
}

// Пароль: от 8 знаков, есть буквы и цифры. Те же правила проверяют сервер и приложение
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

export type PasswordErrorKey = 'short' | 'long' | 'lettersDigits';

// Код ошибки пароля: сервер кладёт по нему русский текст и ключ 'password.<код>', приложение показывает перевод
export function passwordErrorKey(password: string): PasswordErrorKey | null {
  if (password.length < PASSWORD_MIN) return 'short';
  if (password.length > PASSWORD_MAX) return 'long';
  if (!/\p{L}/u.test(password) || !/\d/.test(password)) return 'lettersDigits';
  return null;
}

// Русский текст для старых клиентов и журнала
export const PASSWORD_ERROR_TEXT: Record<PasswordErrorKey, string> = {
  short: `Минимум ${PASSWORD_MIN} символов, буквы и цифры`,
  long: `Не длиннее ${PASSWORD_MAX} символов`,
  lettersDigits: 'Нужны и буквы, и цифры',
};

export function passwordError(password: string): string | null {
  const key = passwordErrorKey(password);
  return key ? PASSWORD_ERROR_TEXT[key] : null;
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
    const key = passwordErrorKey(value);
    if (key) ctx.addIssue({ code: 'custom', message: PASSWORD_ERROR_TEXT[key], params: { key: `password.${key}` } });
  });

const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(254));

// ---------- Анкета регистрации: своя для студента и для преподавателя ----------

export const SIGNUP_MIN_AGE = 14;
export const SIGNUP_NAME_PART_MAX = 40;
export const STAFF_ID_MAX = 32;

export const GENDERS = ['male', 'female'] as const;
export type Gender = (typeof GENDERS)[number];

// Имя, фамилия, отчество: только буквы, пробел, дефис и апостроф; начинается с буквы
const namePartSchema = z
  .string()
  .trim()
  .min(1)
  .max(SIGNUP_NAME_PART_MAX)
  .regex(/^\p{L}[\p{L}\s'’-]*$/u);

// Дата без времени: «2005-03-14»
export const dateOnlySchema = z.iso.date();

// Полных лет на указанный день
export function ageOn(birthDate: string, today: Date): number {
  const [year = 0, month = 1, day = 1] = birthDate.split('-').map(Number);
  const hadBirthday = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day);
  return today.getFullYear() - year - (hadBirthday ? 0 : 1);
}

export const signupStudentSchema = z.object({
  role: z.literal('student'),
  lastName: namePartSchema,
  firstName: namePartSchema,
  gender: z.enum(GENDERS),
  birthDate: dateOnlySchema,
});

export const signupTeacherSchema = z.object({
  role: z.literal('teacher'),
  lastName: namePartSchema,
  firstName: namePartSchema,
  // null — отчества нет
  patronymic: namePartSchema.nullable(),
  // Номер преподавателя, выданный вузом. Виден только админам
  staffId: z
    .string()
    .trim()
    .min(1)
    .max(STAFF_ID_MAX)
    .regex(/^[\p{L}\d-]+$/u),
});

export const signupSchema = z.discriminatedUnion('role', [signupStudentSchema, signupTeacherSchema]);
export type Signup = z.infer<typeof signupSchema>;

export const authStartRequestSchema = z.object({
  email: emailSchema,
  // Регистрация по коду приглашения (роль задаёт код). Без кода и без анкеты — вход в существующий аккаунт
  inviteCode: z.string().trim().min(1).max(64).optional(),
  // Регистрация с анкетой: роль человек выбирает сам. Если почта уже зарегистрирована, анкета не используется — это просто вход
  signup: signupSchema.optional(),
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
  // 6 цифр из письма; 4 цифры — только тестовый код при разработке
  code: z.string().trim().regex(/^(\d{4}|\d{6})$/),
});
export type AuthVerifyRequest = z.infer<typeof authVerifyRequestSchema>;

export const authVerifyResponseSchema = z.object({
  token: z.string(),
});
export type AuthVerifyResponse = z.infer<typeof authVerifyResponseSchema>;

export const okResponseSchema = z.object({ ok: z.literal(true) });
export type OkResponse = z.infer<typeof okResponseSchema>;

// ---------- Смена почты и пароля в настройках аккаунта ----------

// Своя почта — только её владельцу (GET /v1/account/email). У гостя почты нет.
// hasPassword: false — старый аккаунт без пароля: вместо «Сменить пароль» экран «Задать пароль» (по коду с почты)
export const ownMailResponseSchema = z.object({ email: z.string().nullable(), hasPassword: z.boolean() });
export type OwnMailResponse = z.infer<typeof ownMailResponseSchema>;

// Шаг 1: новая почта и текущий пароль. Код уходит на НОВУЮ почту
export const mailChangeStartRequestSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(PASSWORD_MAX),
});
export type MailChangeStartRequest = z.infer<typeof mailChangeStartRequestSchema>;

// Шаг 2: код из письма. Почта меняется только при верном коде
export const mailChangeVerifyRequestSchema = z.object({
  code: z.string().trim().regex(/^(\d{4}|\d{6})$/),
});
export type MailChangeVerifyRequest = z.infer<typeof mailChangeVerifyRequestSchema>;

// Новый пароль — по тем же правилам, что при регистрации
export const passwordChangeRequestSchema = z.object({
  currentPassword: z.string().min(1).max(PASSWORD_MAX),
  newPassword: passwordSchema,
});
export type PasswordChangeRequest = z.infer<typeof passwordChangeRequestSchema>;

// Задать пароль аккаунту без пароля: код с почты вместо текущего пароля
export const passwordSetupRequestSchema = z.object({
  code: z.string().trim().regex(/^(\d{4}|\d{6})$/),
  newPassword: passwordSchema,
});
export type PasswordSetupRequest = z.infer<typeof passwordSetupRequestSchema>;

// Удаление аккаунта, шаг 1: текущий пароль (если он есть) → код на свою почту
export const accountDeleteStartRequestSchema = z.object({ password: z.string().max(PASSWORD_MAX).optional() });
export type AccountDeleteStartRequest = z.infer<typeof accountDeleteStartRequestSchema>;

// Удаление аккаунта, шаг 2: код из письма. Без верного кода аккаунт не удаляется (гостю без почты код не нужен)
export const accountDeleteRequestSchema = z.object({ code: z.string().trim().regex(/^(\d{4}|\d{6})$/).optional() });
export type AccountDeleteRequest = z.infer<typeof accountDeleteRequestSchema>;

// ---------- «Забыли пароль?» (без входа) ----------
// Шаг 1: почта. Ответ одинаковый, есть такой аккаунт или нет
export const passwordResetStartRequestSchema = z.object({ email: emailSchema });
export type PasswordResetStartRequest = z.infer<typeof passwordResetStartRequestSchema>;

// Шаг 2: код из письма и новый пароль. Все старые сеансы завершаются, в ответ — новый сеанс (человек сразу входит)
export const passwordResetRequestSchema = z.object({
  email: emailSchema,
  code: z.string().trim().regex(/^(\d{4}|\d{6})$/),
  newPassword: passwordSchema,
});
export type PasswordResetRequest = z.infer<typeof passwordResetRequestSchema>;

// Сколько других сеансов завершено после смены пароля
export const passwordChangeResponseSchema = z.object({ ok: z.literal(true), ended: z.number().int().nonnegative() });
export type PasswordChangeResponse = z.infer<typeof passwordChangeResponseSchema>;

export const accountResponseSchema = z.object({
  role: roleSchema,
  status: z.enum(['active', 'banned']),
  bannedUntil: z.iso.datetime().nullable(),
  // Показывать ли раздел «Админка»; права всё равно проверяет сервер
  isAdmin: z.boolean(),
});
export type AccountResponse = z.infer<typeof accountResponseSchema>;
