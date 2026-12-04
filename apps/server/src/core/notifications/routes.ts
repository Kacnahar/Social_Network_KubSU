// Адреса уведомлений: список, непрочитанные, «прочитано», настройки и устройства телефона для push.
// Своё видит только сам человек; у кого ещё нет профиля — пустой список.

import {
  API_PREFIX,
  markNotificationsReadRequestSchema,
  pushDeviceRegisterRequestSchema,
  pushDeviceRemoveRequestSchema,
  saveNotificationSettingsRequestSchema,
  type NotificationSettings,
  type NotificationsPage,
  type OkResponse,
  type UnreadCountResponse,
} from '@app/shared';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import type { Db } from '../../db/client';
import { authenticate } from '../auth/service';
import { findProfileId } from '../profile/service';
import { ApiError } from '../errors';
import { removeDevice, saveDevice } from '../push/service';
import { perMinuteLimit } from '../rateLimit';
import { getNotificationSettings, listNotifications, markRead, saveNotificationSettings, unreadCount } from './service';

const listQuery = z.object({ before: z.string().max(80).optional() });
const noProfile = () => new ApiError(403, 'forbidden', 'Сначала заполните профиль', 'common.forbidden');

export function registerNotificationsRoutes(app: FastifyInstance, { db }: { db: Db }): void {
  const session = (request: FastifyRequest) => authenticate(db, request.headers.authorization);
  const myProfile = async (request: FastifyRequest) => findProfileId(db, (await session(request)).accountId);

  app.get(`${API_PREFIX}/notifications`, async (request): Promise<NotificationsPage> => {
    const me = await myProfile(request);
    const { before } = listQuery.parse(request.query);
    return me ? listNotifications(db, me, before) : { notifications: [], nextCursor: null };
  });

  app.get(`${API_PREFIX}/notifications/unread-count`, async (request): Promise<UnreadCountResponse> => {
    const me = await myProfile(request);
    return { count: me ? await unreadCount(db, me) : 0 };
  });

  app.post(`${API_PREFIX}/notifications/read`, async (request): Promise<OkResponse> => {
    const me = await myProfile(request);
    const input = markNotificationsReadRequestSchema.parse(request.body);
    if (me) await markRead(db, me, 'all' in input ? 'all' : input.ids, new Date());
    return { ok: true };
  });

  app.get(`${API_PREFIX}/notifications/settings`, async (request): Promise<NotificationSettings> => {
    const me = await myProfile(request);
    if (!me) throw noProfile();
    return getNotificationSettings(db, me, new Date());
  });

  app.put(`${API_PREFIX}/notifications/settings`, async (request): Promise<NotificationSettings> => {
    const me = await myProfile(request);
    if (!me) throw noProfile();
    return saveNotificationSettings(db, me, saveNotificationSettingsRequestSchema.parse(request.body), new Date());
  });

  const deviceLimit = perMinuteLimit(10);
  // Телефон: токен Expo Push. Браузер — прежние /push/subscriptions
  app.post(`${API_PREFIX}/push/devices`, async (request): Promise<OkResponse> => {
    const { accountId, sessionId } = await session(request);
    deviceLimit(accountId);
    await saveDevice(db, accountId, sessionId, pushDeviceRegisterRequestSchema.parse(request.body));
    return { ok: true };
  });

  app.delete(`${API_PREFIX}/push/devices`, async (request): Promise<OkResponse> => {
    const { accountId } = await session(request);
    await removeDevice(db, accountId, pushDeviceRemoveRequestSchema.parse(request.body).token);
    return { ok: true };
  });
}
