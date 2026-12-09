import { z } from 'zod';
import { authorSchema } from './author';

// Уведомления соцсети: список в приложении и push. О голосовых комнатах здесь нет ничего (правило 2):
// напоминания комнат — отдельная рассылка модуля комнат.

export const NOTIFICATION_TYPES = [
  'post_comment', // комментарий к моей публикации
  'comment_reply', // ответ на мой комментарий
  'post_like', // лайк моей публикации (склеиваются по публикации)
  'comment_like', // лайк моего комментария (склеиваются по комментарию)
  'post_mention', // отметка @ в публикации или комментарии — не подключено (отметок в постах на сервере нет)
  'friend_request', // заявка в друзья
  'friend_accept', // заявку приняли
  'story_mention', // отметка @ в истории
  'story_reply', // ответ на мою историю (сам ответ лежит в личной переписке; открывается она)
  'story_like', // лайк моей истории (склеиваются по истории)
  'forum_reply', // новое сообщение в моей теме форума (склеиваются по теме)
  'forum_like', // лайк моей темы или сообщения форума (склеиваются)
  'forum_best_answer', // моё сообщение выбрали лучшим ответом
  'direct_message', // личное сообщение: только push, в списке уведомлений не появляется (у сообщений свой счётчик)
  'event_reminder', // напоминание из Афиши («Напомнить»); получатель и «кто» — сам человек, в ответе actor = null
] as const;
export const notificationTypeSchema = z.enum(NOTIFICATION_TYPES);
export type NotificationType = z.infer<typeof notificationTypeSchema>;

// Для этих типов функций ещё нет: в настройках они серые с «Скоро», сервер их не создаёт
export const NOT_CONNECTED_NOTIFICATION_TYPES: readonly NotificationType[] = ['post_mention'];
export const isNotificationConnected = (type: NotificationType): boolean => !NOT_CONNECTED_NOTIFICATION_TYPES.includes(type);

// Группы для экрана настроек
export const NOTIFICATION_GROUPS = [
  { key: 'posts', types: ['post_comment', 'comment_reply', 'post_like', 'comment_like', 'post_mention'] },
  { key: 'friends', types: ['friend_request', 'friend_accept'] },
  { key: 'stories', types: ['story_mention', 'story_reply', 'story_like'] },
  { key: 'forum', types: ['forum_reply', 'forum_like', 'forum_best_answer'] },
  { key: 'other', types: ['direct_message', 'event_reminder'] },
] as const satisfies readonly { key: string; types: readonly NotificationType[] }[];

// Что открыть по нажатию. targetId — главное (публикация, тема, история, профиль), subId — внутри него
// (комментарий, сообщение). Для заявок в друзья и их принятия открывается профиль того, кто их прислал.
export const notificationItemSchema = z.object({
  notificationId: z.string(),
  type: notificationTypeSchema,
  // Последний, кто это сделал; null — его профиль больше не виден
  actor: authorSchema.nullable(),
  // Сколько ещё людей сделали то же самое («Аня и ещё 5 оценили…»)
  othersCount: z.number().int().min(0),
  targetId: z.string().nullable(),
  subId: z.string().nullable(),
  // Начало текста комментария или сообщения
  preview: z.string().nullable(),
  read: z.boolean(),
  createdAt: z.iso.datetime(),
});
export type NotificationItem = z.infer<typeof notificationItemSchema>;

export const NOTIFICATIONS_PAGE_SIZE = 20;
export const notificationsPageSchema = z.object({
  notifications: z.array(notificationItemSchema),
  nextCursor: z.string().nullable(),
});
export type NotificationsPage = z.infer<typeof notificationsPageSchema>;

export const unreadCountResponseSchema = z.object({ count: z.number().int().min(0) });
export type UnreadCountResponse = z.infer<typeof unreadCountResponseSchema>;

export const markNotificationsReadRequestSchema = z.union([
  z.object({ all: z.literal(true) }),
  z.object({ ids: z.array(z.uuid()).min(1).max(100) }),
]);
export type MarkNotificationsReadRequest = z.infer<typeof markNotificationsReadRequestSchema>;

// Настройки: тип выключен — push не приходит (в списке запись остаётся); общий выключатель и пауза — то же для всех типов
export const PAUSE_HOURS = [1, 8, 24] as const;
export const notificationSettingsSchema = z.object({
  pushEnabled: z.boolean(),
  pausedUntil: z.iso.datetime().nullable(),
  types: z.record(notificationTypeSchema, z.boolean()),
});
export type NotificationSettings = z.infer<typeof notificationSettingsSchema>;

export const saveNotificationSettingsRequestSchema = z.object({
  pushEnabled: z.boolean().optional(),
  // 0 — снять паузу
  pauseHours: z.union([z.literal(0), ...PAUSE_HOURS.map((hours) => z.literal(hours))]).optional(),
  types: z.partialRecord(notificationTypeSchema, z.boolean()).optional(),
});
export type SaveNotificationSettingsRequest = z.infer<typeof saveNotificationSettingsRequestSchema>;

// Телефон (iOS, Android): токен Expo Push. Браузер регистрируется прежним адресом /v1/push/subscriptions
export const PUSH_PLATFORMS = ['web', 'ios', 'android'] as const;
export const pushPlatformSchema = z.enum(PUSH_PLATFORMS);
export type PushPlatform = z.infer<typeof pushPlatformSchema>;

const expoTokenSchema = z.string().regex(/^(Exponent|Expo)PushToken\[[A-Za-z0-9_-]{10,200}\]$/);
export const pushDeviceRegisterRequestSchema = z.object({
  platform: z.enum(['ios', 'android']),
  token: expoTokenSchema,
});
export type PushDeviceRegisterRequest = z.infer<typeof pushDeviceRegisterRequestSchema>;

export const pushDeviceRemoveRequestSchema = z.object({ token: expoTokenSchema });
export type PushDeviceRemoveRequest = z.infer<typeof pushDeviceRemoveRequestSchema>;

// Куда ведёт уведомление — одинаково для нажатия в списке и для push (адрес внутри приложения)
export function notificationPath(item: Pick<NotificationItem, 'type' | 'targetId' | 'subId'>): string {
  const { type, targetId, subId } = item;
  if (!targetId) return '/notifications';
  const id = encodeURIComponent(targetId);
  const sub = subId ? encodeURIComponent(subId) : null;
  switch (type) {
    case 'post_comment':
    case 'comment_like':
    case 'comment_reply':
    case 'post_mention':
      return sub ? `/posts/${id}?commentId=${sub}` : `/posts/${id}`;
    case 'post_like':
      return `/posts/${id}`;
    case 'friend_request':
    case 'friend_accept':
      return `/profiles/${id}`;
    case 'story_mention':
    case 'story_like':
      return `/stories/${id}`;
    // Ответ на историю лежит в личной переписке: targetId — переписка
    case 'story_reply':
      return `/messages/${id}`;
    case 'forum_reply':
    case 'forum_like':
    case 'forum_best_answer':
      return sub ? `/catalog/forum-topic?topicId=${id}&replyId=${sub}` : `/catalog/forum-topic?topicId=${id}`;
    case 'direct_message':
      return `/messages/${id}`;
    case 'event_reminder':
      return eventPath(targetId);
    default:
      return '/notifications';
  }
}

// Адрес события внутри приложения: открывает Афишу и окно этого события (тот же адрес в ссылке «Поделиться»)
export const eventPath = (eventId: string): string => `/catalog/events?eventId=${encodeURIComponent(eventId)}`;
