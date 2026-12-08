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

// Общие тексты ошибок — в одном месте. Текст, который видит человек, приложение берёт из своего перевода
// по ключу (apps/mobile/src/i18n/locales/<язык>/errors.json); русский текст здесь обязан совпадать с ним —
// это проверяет errorTexts.test.ts для каждой ошибки сервера
type ErrorText = { readonly key: string; readonly message: string };
export const VALIDATION: ErrorText = { key: 'common.validationError', message: 'Проверьте введённые данные' };
export const FILE_TOO_LARGE: ErrorText = { key: 'common.fileTooLarge', message: 'Файл слишком большой' };
export const PAYLOAD_TOO_LARGE: ErrorText = { key: 'common.payloadTooLarge', message: 'Слишком большой запрос' };
export const FILE_TYPE: ErrorText = { key: 'common.fileTypeUnsupported', message: 'Такой тип файла не подходит' };
export const TOO_MANY_REQUESTS: ErrorText = { key: 'common.tooManyRequests', message: 'Слишком много запросов. Подождите минуту' };
// Лимиты частоты действий (core/limits.ts): посты, комментарии, лайки, жалобы и т. п.
export const TOO_OFTEN: ErrorText = { key: 'common.tooOften', message: 'Слишком часто, попробуйте позже' };
export const INTERNAL: ErrorText = { key: 'common.internalError', message: 'Что-то пошло не так. Попробуйте позже' };
export const UNAUTHORIZED: ErrorText = { key: 'common.unauthorized', message: 'Нужно войти заново' };
export const ROUTE_NOT_FOUND: ErrorText = { key: 'common.routeNotFound', message: 'Такого адреса нет' };

// Адреса загрузки файлов: только у них превышение размера — «Файл слишком большой»
const UPLOAD_PATHS = ['/v1/media', '/v1/messages/files'];
export const isUploadRoute = (url: string): boolean => UPLOAD_PATHS.includes(url.split('?')[0] ?? '');

// Ошибка проверки данных (в том числе испорченный курсор подгрузки) — один текст для всех
export const validationError = () => new ApiError(400, 'validation_error', VALIDATION.message, VALIDATION.key);

export const unauthorized = () => new ApiError(401, 'unauthorized', UNAUTHORIZED.message, UNAUTHORIZED.key);
export const invalidCode = () => new ApiError(400, 'invalid_code', 'Код не подошёл или устарел', 'auth.invalidCode');
export const invalidInvite = () =>
  new ApiError(400, 'invalid_invite', 'Код приглашения не подошёл или больше не действует', 'auth.invalidInvite');

// Слишком много запросов: в params.minutes — через сколько минут можно снова (приложение пишет «попробуйте через N минут»)
export const tooManyRequests = (
  retryMs: number,
  message = TOO_MANY_REQUESTS.message,
  key = TOO_MANY_REQUESTS.key,
) => new ApiError(429, 'too_many_requests', message, key, { minutes: Math.max(1, Math.ceil(retryMs / 60_000)) });
