// «Аккаунт»: своя почта, смена почты (код на новую почту), смена и установка пароля, коды для удаления — запросы к серверу
import { authStartResponseSchema, ownMailResponseSchema, passwordChangeResponseSchema } from '@app/shared';
import { request } from '../../lib/api';

export type OwnMail = { email: string | null; hasPassword: boolean };

export const getOwnEmail = (token: string): Promise<OwnMail> => request('/account/email', ownMailResponseSchema, { token });

// Шаг 1: новая почта и текущий пароль. Ответ одинаковый, свободна почта или занята; в разработке сервер возвращает код (devCode)
export const startEmailChange = (token: string, email: string, password: string): Promise<string | undefined> =>
  request('/account/email/start', authStartResponseSchema, { method: 'POST', token, body: { email, password } }).then((response) => response.devCode);

// Шаг 2: код из письма. После смены почты другие устройства выходят; возвращает, сколько сеансов завершено
export const verifyEmailChange = (token: string, code: string): Promise<number> =>
  request('/account/email/verify', passwordChangeResponseSchema, { method: 'POST', token, body: { code } }).then((response) => response.ended);

// Возвращает, сколько других сеансов завершено
export const changePassword = (token: string, currentPassword: string, newPassword: string): Promise<number> =>
  request('/account/password', passwordChangeResponseSchema, { method: 'PUT', token, body: { currentPassword, newPassword } }).then((response) => response.ended);

// «Задать пароль» (у аккаунта его ещё нет): код на свою почту → код и новый пароль
export const startPasswordSetup = (token: string): Promise<string | undefined> =>
  request('/account/password/setup/start', authStartResponseSchema, { method: 'POST', token, body: {} }).then((response) => response.devCode);

export const finishPasswordSetup = (token: string, code: string, newPassword: string): Promise<number> =>
  request('/account/password/setup', passwordChangeResponseSchema, { method: 'POST', token, body: { code, newPassword } }).then((response) => response.ended);

// Удаление, шаг 1: текущий пароль (если он есть) → код на свою почту
export const startAccountDeletion = (token: string, password?: string): Promise<string | undefined> =>
  request('/account/delete/start', authStartResponseSchema, { method: 'POST', token, body: password ? { password } : {} }).then((response) => response.devCode);
