// Ядро соцсети: общий клиент API и запросы входа, аккаунта и уведомлений
import {
  API_PREFIX,
  accountResponseSchema,
  authStartResponseSchema,
  authVerifyResponseSchema,
  errorResponseSchema,
  healthResponseSchema,
  myProfileResponseSchema,
  okResponseSchema,
  profileSchema,
  pushConfigResponseSchema,
  uploadMediaResponseSchema,
  usernameAvailableResponseSchema,
  type AccountResponse,
  type AuthStartRequest,
  type AuthStartResponse,
  type ErrorCode,
  type HealthResponse,
  type MediaPurpose,
  type MyProfileResponse,
  type Profile,
  type PushConfigResponse,
  type PushSubscribeRequest,
  type UpdateProfileRequest,
  type UploadMediaResponse,
} from '@app/shared';
import type { z } from 'zod';
import { t } from '../i18n';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

const REQUEST_TIMEOUT_MS = 8000;
// Фото весит заметно больше обычного запроса
export const UPLOAD_TIMEOUT_MS = 60_000;

export class ApiError extends Error {
  constructor(
    readonly code: ErrorCode | 'network_error',
    message: string,
  ) {
    super(message);
  }
}

const networkError = () => new ApiError('network_error', t('errors.client.network'));

// Текст ошибки сервера на языке интерфейса: по ключу key; нет перевода — русский message сервера
export const serverErrorText = (error: { key?: string; params?: Record<string, string | number>; message: string }): string =>
  error.key ? t(`errors.${error.key}`, { ...error.params, defaultValue: error.message }) : error.message;

// Лимит запросов (429): всегда один общий текст; с числом минут, если сервер его прислал
export const rateLimitText = (minutes: unknown): string => {
  const count = typeof minutes === 'number' ? Math.ceil(minutes) : typeof minutes === 'string' ? Math.ceil(Number(minutes)) : NaN;
  return Number.isFinite(count) && count > 0 ? t('errors.client.rateLimit', { count }) : t('errors.client.rateLimitLater');
};

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  // Готовые байты с собственным Content-Type (например, фото); вместо JSON-тела
  rawBody?: { data: Blob; contentType: string };
  token?: string;
  baseUrl?: string;
  timeoutMs?: number;
  // Дополнительные заголовки (например, тип и имя файла при загрузке)
  headers?: Record<string, string>;
};

export async function request<T>(path: string, schema: z.ZodType<T>, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { ...options.headers };
  if (options.rawBody) headers['content-type'] = options.rawBody.contentType;
  else if (options.body !== undefined) headers['content-type'] = 'application/json';
  if (options.token) headers.authorization = `Bearer ${options.token}`;

  let response: Response;
  try {
    response = await fetch(`${options.baseUrl ?? API_URL}${API_PREFIX}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.rawBody ? options.rawBody.data : options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: AbortSignal.timeout(options.timeoutMs ?? REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw networkError();
  }

  const json: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = errorResponseSchema.safeParse(json);
    // Лимит частоты действий (посты, лайки, жалобы…) — свой короткий текст «Слишком часто, попробуйте позже»
    if (response.status === 429 && parsed.success && parsed.data.error.key === 'common.tooOften') {
      throw new ApiError('too_many_requests', serverErrorText(parsed.data.error));
    }
    if (response.status === 429) {
      const minutes = parsed.success ? parsed.data.error.params?.minutes : undefined;
      throw new ApiError(parsed.success ? parsed.data.error.code : 'too_many_requests', rateLimitText(minutes));
    }
    if (parsed.success) throw new ApiError(parsed.data.error.code, serverErrorText(parsed.data.error));
    throw new ApiError('internal_error', t('errors.client.unknown'));
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) throw new ApiError('internal_error', t('errors.client.badResponse'));
  return parsed.data;
}

export const fetchHealth = (baseUrl?: string): Promise<HealthResponse> =>
  request('/health', healthResponseSchema, { baseUrl });

export const authStart = (body: AuthStartRequest): Promise<AuthStartResponse> =>
  request('/auth/start', authStartResponseSchema, { method: 'POST', body });

export const authVerify = (email: string, code: string): Promise<string> =>
  request('/auth/verify', authVerifyResponseSchema, { method: 'POST', body: { email, code } }).then(
    (response) => response.token,
  );

// Вход по почте и паролю
export const authLogin = (email: string, password: string): Promise<string> =>
  request('/auth/login', authVerifyResponseSchema, { method: 'POST', body: { email, password } }).then((response) => response.token);

// «Забыли пароль?»: шаг 1 — код на почту (ответ одинаковый, есть такой аккаунт или нет)
export const passwordResetStart = (email: string): Promise<AuthStartResponse> =>
  request('/auth/password/reset/start', authStartResponseSchema, { method: 'POST', body: { email } });

// Шаг 2 — код и новый пароль; все старые сеансы завершаются, в ответ новый сеанс (человек сразу входит)
export const passwordReset = (email: string, code: string, newPassword: string): Promise<string> =>
  request('/auth/password/reset', authVerifyResponseSchema, { method: 'POST', body: { email, code, newPassword } }).then((response) => response.token);

// Вход гостем без регистрации: сервер сразу выдаёт токен, смотреть можно, менять нельзя
export const authGuest = (): Promise<string> =>
  request('/auth/guest', authVerifyResponseSchema, { method: 'POST' }).then((response) => response.token);

export const logout = (token: string) => request('/auth/logout', okResponseSchema, { method: 'POST', token });

export const getAccount = (token: string): Promise<AccountResponse> =>
  request('/account', accountResponseSchema, { token });

export const getProfile = (token: string): Promise<Profile | null> =>
  request('/profile', myProfileResponseSchema, { token }).then((response: MyProfileResponse) => response.profile);

// Свой профиль вместе с настройками «что видно в профиле»
export const getMyProfile = (token: string): Promise<MyProfileResponse> => request('/profile', myProfileResponseSchema, { token });

// Свободен ли публичный никнейм (свой нынешний считается свободным)
export const checkUsername = (token: string, username: string): Promise<boolean> =>
  request(`/profile/username-available?username=${encodeURIComponent(username)}`, usernameAvailableResponseSchema, { token }).then(
    (response) => response.available,
  );

export const updateProfile = (token: string, body: UpdateProfileRequest): Promise<Profile> =>
  request('/profile', myProfileResponseSchema, { method: 'PUT', token, body }).then((response) => {
    if (!response.profile) throw new ApiError('internal_error', t('errors.client.badResponse'));
    return response.profile;
  });

export const getProfileById = (token: string, profileId: string): Promise<Profile> =>
  request(`/profiles/${encodeURIComponent(profileId)}`, profileSchema, { token });

export const uploadMedia = (token: string, purpose: MediaPurpose, blob: Blob): Promise<UploadMediaResponse> =>
  request(`/media?purpose=${purpose}`, uploadMediaResponseSchema, {
    method: 'POST',
    token,
    rawBody: { data: blob, contentType: blob.type },
    timeoutMs: UPLOAD_TIMEOUT_MS,
  });

// Картинки отдаются без токена; путь уже содержит /v1, поэтому склеиваем только с адресом сервера
export const mediaUrl = (path: string | null): string | null => (path ? `${API_URL}${path}` : null);

// Без верного кода из письма сервер аккаунт не удаляет (гость без почты удаляется без кода)
export const deleteAccount = (token: string, code?: string) =>
  request('/account', okResponseSchema, { method: 'DELETE', token, body: code ? { code } : {} });

export const getPushConfig = (): Promise<PushConfigResponse> => request('/push/config', pushConfigResponseSchema);

export const subscribePush = (token: string, body: PushSubscribeRequest) =>
  request('/push/subscriptions', okResponseSchema, { method: 'POST', token, body });

export const unsubscribePush = (token: string, endpoint: string) =>
  request('/push/subscriptions', okResponseSchema, { method: 'DELETE', token, body: { endpoint } });
