// Запросы ЯДРА соцсети: состояние сервера, вход, аккаунт, подписка на уведомления.

import {
  API_PREFIX,
  MEDIA_MAX_BYTES,
  MEDIA_TYPES,
  authPasswordLoginRequestSchema,
  authStartRequestSchema,
  authVerifyRequestSchema,
  mailChangeStartRequestSchema,
  mailChangeVerifyRequestSchema,
  passwordChangeRequestSchema,
  passwordSetupRequestSchema,
  passwordResetRequestSchema,
  passwordResetStartRequestSchema,
  accountDeleteRequestSchema,
  accountDeleteStartRequestSchema,
  mediaPurposeSchema,
  updatePrivacyRequestSchema,
  updateProfileRequestSchema,
  usernameSchema,
  pushSubscribeRequestSchema,
  pushUnsubscribeRequestSchema,
  type AccountResponse,
  type AccountSessionsResponse,
  type AuthStartResponse,
  type AuthVerifyResponse,
  type HealthResponse,
  type MyProfileResponse,
  type OkResponse,
  type OwnMailResponse,
  type PasswordChangeResponse,
  type EndSessionsResponse,
  type LoginHistory,
  type PrivacyResponse,
  type Profile,
  type PushConfigResponse,
  type UploadMediaResponse,
  type UsernameAvailableResponse,
} from '@app/shared';
import type { FastifyInstance } from 'fastify';
import type { Config } from '../config';
import type { Db } from '../db/client';
import { z } from 'zod';
import { deleteAccount, getAccountStanding, isBanned } from './account';
import { authenticate, endOtherSessions, endOwnSession, endSession, isEmaillessGuest, listLogins, listSessions, loginWithPassword, startGuestSession, startLogin, verifyLogin, type AuthDeps } from './auth/service';
import { hitLimit } from './limits';
import { registerReportsRoutes } from './reports/routes';
import { perMinuteLimit } from './rateLimit';
import {
  changePassword,
  confirmAccountDeletion,
  finishPasswordReset,
  finishPasswordSetup,
  getOwnEmail,
  startAccountDeletion,
  startMailChange,
  startPasswordReset,
  startPasswordSetup,
  verifyMailChange,
} from './auth/credentials';
import { ApiError, unauthorized } from './errors';
import type { Mailer } from './mailer';
import { readMedia, uploadMedia } from './media/service';
import type { MediaStorage } from './media/storage';
import { getOwnProfile, getProfileById, isUsernameAvailable, saveOwnProfile, savePrivacy } from './profile/service';
import { registerFriendsRoutes } from './friends/routes';
import { registerBlocksRoutes } from './blocks/routes';
import { registerSearchRoutes } from './search/routes';
import { registerNotificationsRoutes } from './notifications/routes';
import { removeSubscription, saveSubscription, type PushGateway } from './push/service';

const SERVICE_NAME = 'app-server';
const SERVICE_VERSION = '0.9.0';
const idParam = z.uuid();

export type CoreDeps = {
  config: Config;
  db: Db;
  mailer: Mailer;
  // null — напоминания выключены
  push: PushGateway | null;
  media: MediaStorage;
};

export function registerCoreRoutes(app: FastifyInstance, { config, db, mailer, push, media }: CoreDeps): void {
  const mediaDeps = { db, media };
  const authDeps: AuthDeps = { db, config, mailer, onMailError: (error) => app.log.error(error) };
  const authLimit = { config: { rateLimit: { max: config.authRateLimitPerMinute, timeWindow: '1 minute' } } };

  app.get(`${API_PREFIX}/health`, async (): Promise<HealthResponse> => ({
    status: 'ok',
    service: SERVICE_NAME,
    version: SERVICE_VERSION,
    time: new Date().toISOString(),
  }));

  // ---------- Вход ----------

  app.post(`${API_PREFIX}/auth/start`, authLimit, async (request): Promise<AuthStartResponse> => {
    const result = await startLogin(authDeps, authStartRequestSchema.parse(request.body));
    return { ok: true, ...result };
  });

  app.post(`${API_PREFIX}/auth/verify`, authLimit, async (request): Promise<AuthVerifyResponse> =>
    verifyLogin(authDeps, authVerifyRequestSchema.parse(request.body), { ip: request.ip, userAgent: request.headers['user-agent'] }),
  );

  app.post(`${API_PREFIX}/auth/login`, authLimit, async (request): Promise<AuthVerifyResponse> =>
    loginWithPassword(authDeps, authPasswordLoginRequestSchema.parse(request.body), { ip: request.ip, userAgent: request.headers['user-agent'] }),
  );
  // Вход гостем без регистрации: только просмотр. Почты у такого аккаунта нет
  app.post(`${API_PREFIX}/auth/guest`, authLimit, async (request): Promise<AuthVerifyResponse> =>
    startGuestSession(db, { ip: request.ip, userAgent: request.headers['user-agent'] }),
  );

  // «Забыли пароль?», шаг 1: почта. Ответ одинаковый, есть такой аккаунт или нет
  app.post(`${API_PREFIX}/auth/password/reset/start`, authLimit, async (request): Promise<AuthStartResponse> => {
    const { devCode } = await startPasswordReset(authDeps, passwordResetStartRequestSchema.parse(request.body));
    return devCode ? { ok: true, devCode } : { ok: true };
  });
  // Шаг 2: код и новый пароль → все старые сеансы завершены, в ответ новый сеанс (человек сразу входит)
  app.post(`${API_PREFIX}/auth/password/reset`, authLimit, async (request): Promise<AuthVerifyResponse> =>
    finishPasswordReset(authDeps, passwordResetRequestSchema.parse(request.body), { ip: request.ip, userAgent: request.headers['user-agent'] }),
  );

  app.post(`${API_PREFIX}/auth/logout`, async (request): Promise<OkResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    await endSession(db, session.sessionId);
    // Гостю без почты вернуться в аккаунт нечем — удаляем его вместе с сессией
    if (await isEmaillessGuest(db, session.accountId)) await deleteAccount(mediaDeps, session.accountId);
    return { ok: true };
  });

  // ---------- Аккаунт: без ника комнат и без идентификаторов ----------

  app.get(`${API_PREFIX}/account`, async (request): Promise<AccountResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    const account = await getAccountStanding(db, session.accountId);
    if (!account) throw unauthorized();
    // Истёкший бан наружу не показываем: для приложения человек снова «активен»
    const banned = isBanned(account, new Date());
    return {
      role: account.role,
      status: banned ? 'banned' : 'active',
      bannedUntil: banned ? (account.bannedUntil?.toISOString() ?? null) : null,
      isAdmin: account.emailHash !== null && config.adminEmailHashes.includes(account.emailHash),
    };
  });

  // Удаление аккаунта: шаг 1 — пароль (если есть) и код на свою почту; шаг 2 — DELETE с кодом. Без верного кода — отказ
  app.post(`${API_PREFIX}/account/delete/start`, authLimit, async (request): Promise<AuthStartResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    return { ok: true, ...(await startAccountDeletion(authDeps, session.accountId, accountDeleteStartRequestSchema.parse(request.body ?? {}))) };
  });

  app.delete(`${API_PREFIX}/account`, authLimit, async (request): Promise<OkResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    await confirmAccountDeletion({ ...authDeps, ...mediaDeps }, session.accountId, accountDeleteRequestSchema.parse(request.body ?? {}));
    return { ok: true };
  });

  // ---------- Профиль соцсети: открытые данные, без ника комнат ----------

  app.get(`${API_PREFIX}/profile`, async (request): Promise<MyProfileResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    return getOwnProfile(db, session.accountId);
  });

  app.put(`${API_PREFIX}/profile`, async (request): Promise<MyProfileResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    return saveOwnProfile(mediaDeps, session.accountId, updateProfileRequestSchema.parse(request.body));
  });

  // Свободен ли публичный никнейм: для подсказки в форме, пока человек печатает
  app.get<{ Querystring: { username?: string } }>(
    `${API_PREFIX}/profile/username-available`,
    async (request): Promise<UsernameAvailableResponse> => {
      const session = await authenticate(db, request.headers.authorization);
      const username = usernameSchema.parse(request.query.username);
      return { available: await isUsernameAvailable(db, session.accountId, username) };
    },
  );

  app.put(`${API_PREFIX}/profile/privacy`, async (request): Promise<PrivacyResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    return { privacy: await savePrivacy(db, session.accountId, updatePrivacyRequestSchema.parse(request.body)) };
  });

  // История входов: последние 50, новые сверху
  app.get(`${API_PREFIX}/account/logins`, async (request): Promise<LoginHistory> => {
    const session = await authenticate(db, request.headers.authorization);
    return { logins: await listLogins(db, session.accountId) };
  });

  // ---------- Смена почты и пароля ----------
  // Единственный адрес, который отдаёт почту, — и только её владельцу (исключение из жёсткого правила 1, решение T118)
  app.get(`${API_PREFIX}/account/email`, async (request): Promise<OwnMailResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    return getOwnEmail(db, config, session.accountId);
  });

  app.post(`${API_PREFIX}/account/email/start`, authLimit, async (request): Promise<AuthStartResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    const result = await startMailChange(authDeps, session.accountId, mailChangeStartRequestSchema.parse(request.body));
    return { ok: true, ...result };
  });

  app.post(`${API_PREFIX}/account/email/verify`, authLimit, async (request): Promise<PasswordChangeResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    return { ok: true, ended: await verifyMailChange(authDeps, session, mailChangeVerifyRequestSchema.parse(request.body)) };
  });

  app.put(`${API_PREFIX}/account/password`, authLimit, async (request): Promise<PasswordChangeResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    return { ok: true, ended: await changePassword(db, session, passwordChangeRequestSchema.parse(request.body)) };
  });

  // «Задать пароль» для старого аккаунта без пароля: код на свою почту, затем код и новый пароль
  app.post(`${API_PREFIX}/account/password/setup/start`, authLimit, async (request): Promise<AuthStartResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    return { ok: true, ...(await startPasswordSetup(authDeps, session.accountId)) };
  });

  app.post(`${API_PREFIX}/account/password/setup`, authLimit, async (request): Promise<PasswordChangeResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    return { ok: true, ended: await finishPasswordSetup(authDeps, session, passwordSetupRequestSchema.parse(request.body)) };
  });

  // Завершить все сеансы, кроме этого устройства
  app.post(`${API_PREFIX}/account/sessions/end-others`, async (request): Promise<EndSessionsResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    return { ended: await endOtherSessions(db, session) };
  });

  // «Активные сеансы»: мои устройства и «Завершить» для каждого (кроме этого)
  app.get(`${API_PREFIX}/account/sessions`, async (request): Promise<AccountSessionsResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    return { sessions: await listSessions(db, session) };
  });

  app.delete<{ Params: { sessionId: string } }>(`${API_PREFIX}/account/sessions/:sessionId`, async (request): Promise<OkResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    await endOwnSession(db, session, z.string().regex(/^[0-9a-f]{32}$/).parse(request.params.sessionId));
    return { ok: true };
  });

  registerFriendsRoutes(app, { db });
  registerBlocksRoutes(app, { db });
  registerReportsRoutes(app, { db });
  registerSearchRoutes(app, { db });
  registerNotificationsRoutes(app, { db });

  app.get<{ Params: { profileId: string } }>(`${API_PREFIX}/profiles/:profileId`, async (request): Promise<Profile> => {
    const session = await authenticate(db, request.headers.authorization);
    return getProfileById(db, idParam.parse(request.params.profileId), session.accountId);
  });

  // ---------- Фото ----------

  // Тело запроса — сами байты картинки
  app.addContentTypeParser([...MEDIA_TYPES], { parseAs: 'buffer', bodyLimit: MEDIA_MAX_BYTES }, (_request, body, done) => {
    done(null, body);
  });

  app.post<{ Querystring: { purpose?: string } }>(
    `${API_PREFIX}/media`,
    { bodyLimit: MEDIA_MAX_BYTES },
    async (request): Promise<UploadMediaResponse> => {
      const session = await authenticate(db, request.headers.authorization);
      const purpose = mediaPurposeSchema.parse(request.query.purpose);
      hitLimit('mediaUpload', session.accountId);
      return uploadMedia(mediaDeps, session.accountId, purpose, request.body);
    },
  );

  // Фото отдаются без входа: адрес содержит длинный случайный идентификатор, который нельзя угадать.
  // Иначе обычная картинка на странице не смогла бы загрузиться.
  app.get<{ Params: { mediaId: string } }>(`${API_PREFIX}/media/:mediaId`, async (request, reply) => {
    const parsed = idParam.safeParse(request.params.mediaId);
    const file = parsed.success ? await readMedia(mediaDeps, parsed.data) : null;
    if (!file) throw new ApiError(404, 'not_found', 'Такого фото нет', 'media.notFound');
    return reply
      .header('content-type', file.mime)
      .header('cache-control', 'private, max-age=31536000, immutable')
      .header('x-content-type-options', 'nosniff')
      .header('cross-origin-resource-policy', 'cross-origin')
      .send(file.data);
  });

  // ---------- Уведомления ----------

  const pushRegisterLimit = perMinuteLimit(10);
  app.get(`${API_PREFIX}/push/config`, async (): Promise<PushConfigResponse> => ({
    vapidPublicKey: push?.publicKey ?? null,
  }));

  app.post(`${API_PREFIX}/push/subscriptions`, async (request): Promise<OkResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    if (!push) throw new ApiError(503, 'push_unavailable', 'Напоминания временно недоступны', 'push.unavailable');
    pushRegisterLimit(session.accountId);
    await saveSubscription(db, session.accountId, session.sessionId, pushSubscribeRequestSchema.parse(request.body));
    return { ok: true };
  });

  app.delete(`${API_PREFIX}/push/subscriptions`, async (request): Promise<OkResponse> => {
    const session = await authenticate(db, request.headers.authorization);
    const { endpoint } = pushUnsubscribeRequestSchema.parse(request.body);
    await removeSubscription(db, session.accountId, endpoint);
    return { ok: true };
  });
}
