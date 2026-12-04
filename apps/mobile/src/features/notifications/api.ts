// Уведомления: запросы к серверу
import {
  NOTIFICATIONS_PAGE_SIZE,
  notificationSettingsSchema,
  notificationsPageSchema,
  okResponseSchema,
  unreadCountResponseSchema,
  type MarkNotificationsReadRequest,
  type NotificationSettings,
  type NotificationsPage,
  type PushDeviceRegisterRequest,
  type SaveNotificationSettingsRequest,
} from '@app/shared';
import { request } from '../../lib/api';

export { NOTIFICATIONS_PAGE_SIZE };

export const getNotifications = (token: string, before?: string | null): Promise<NotificationsPage> =>
  request(`/notifications${before ? `?before=${encodeURIComponent(before)}` : ''}`, notificationsPageSchema, { token });

export const getUnreadCount = (token: string): Promise<number> =>
  request('/notifications/unread-count', unreadCountResponseSchema, { token }).then((response) => response.count);

export const markNotificationsRead = (token: string, body: MarkNotificationsReadRequest) =>
  request('/notifications/read', okResponseSchema, { method: 'POST', token, body });

export const getNotificationSettings = (token: string): Promise<NotificationSettings> =>
  request('/notifications/settings', notificationSettingsSchema, { token });

export const saveNotificationSettings = (token: string, body: SaveNotificationSettingsRequest): Promise<NotificationSettings> =>
  request('/notifications/settings', notificationSettingsSchema, { method: 'PUT', token, body });

// Телефон (iOS, Android): токен Expo Push. Браузер подписывается через lib/push.web.ts
export const registerPushDevice = (token: string, body: PushDeviceRegisterRequest) =>
  request('/push/devices', okResponseSchema, { method: 'POST', token, body });

export const removePushDevice = (token: string, deviceToken: string) =>
  request('/push/devices', okResponseSchema, { method: 'DELETE', token, body: { token: deviceToken } });
