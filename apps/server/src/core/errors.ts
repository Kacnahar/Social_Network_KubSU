import type { ErrorCode, ErrorParams } from '@app/shared';

// key — устойчивый ключ текста для перевода в приложении (например 'auth.invalidCode');
// params — подстановки в текст. message — русский текст для старых клиентов и журнала.
// Без своего ключа берётся общий: 'common.<code>'
export class ApiError extends Error {
  readonly key: string;
  constructor(
    readonly statusCode: number,
    readonly code: ErrorCode,
    message: string,
    key?: string,
    readonly params?: ErrorParams,
  ) {
    super(message);
    this.key = key ?? `common.${code}`;
  }
}

export const unauthorized = () => new ApiError(401, 'unauthorized', 'Нужно войти заново', 'common.unauthorized');
export const invalidCode = () => new ApiError(400, 'invalid_code', 'Код не подошёл или устарел', 'auth.invalidCode');
export const invalidInvite = () =>
  new ApiError(400, 'invalid_invite', 'Код приглашения не подошёл или больше не действует', 'auth.invalidInvite');

// Слишком много запросов: в params.minutes — через сколько минут можно снова (приложение пишет «попробуйте через N минут»)
export const tooManyRequests = (
  retryMs: number,
  message = 'Слишком много запросов. Подождите минуту',
  key = 'common.tooManyRequests',
) => new ApiError(429, 'too_many_requests', message, key, { minutes: Math.max(1, Math.ceil(retryMs / 60_000)) });
