import { z } from 'zod';
import { roleSchema } from './roles';

// Друзья соцсети. Подписчиков нет — только взаимная дружба по заявке.

export const FRIENDSHIPS = ['self', 'none', 'friends', 'outgoing', 'incoming'] as const;
// self — это мой профиль; outgoing — я отправил заявку; incoming — мне отправили заявку
export const friendshipSchema = z.enum(FRIENDSHIPS);
export type Friendship = z.infer<typeof friendshipSchema>;

// Кто может: все / друзья / никто
export const AUDIENCES = ['all', 'friends', 'nobody'] as const;
export const audienceSchema = z.enum(AUDIENCES);
export type Audience = z.infer<typeof audienceSchema>;

export const friendItemSchema = z.object({
  profileId: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  role: roleSchema,
  username: z.string().nullable(),
  // Когда стали друзьями или когда пришла заявка
  since: z.iso.datetime(),
  // Только в списке чужих друзей: какая у меня дружба с этим человеком
  friendship: friendshipSchema.optional(),
});
export type FriendItem = z.infer<typeof friendItemSchema>;

export const friendsListSchema = z.object({ friends: z.array(friendItemSchema) });
export type FriendsList = z.infer<typeof friendsListSchema>;

export const friendRequestsSchema = z.object({ requests: z.array(friendItemSchema) });
export type FriendRequests = z.infer<typeof friendRequestsSchema>;

export const friendshipResponseSchema = z.object({ friendship: friendshipSchema });
export type FriendshipResponse = z.infer<typeof friendshipResponseSchema>;

export const mentionableSchema = z.object({ people: z.array(friendItemSchema.omit({ since: true })) });
export type Mentionable = z.infer<typeof mentionableSchema>;

// Статус «в сети»: online — сейчас; at — точное время; recently — «был(а) недавно» (точное время скрыто)
export const lastSeenSchema = z.object({
  state: z.enum(['online', 'at', 'recently']),
  at: z.iso.datetime().nullable(),
});
export type LastSeen = z.infer<typeof lastSeenSchema>;

// История входов и сеансы
export const loginEventSchema = z.object({
  at: z.iso.datetime(),
  // «iPhone · Safari», «Android · приложение»
  device: z.string(),
  // IP со скрытой второй половиной: «93.184.*.*»
  place: z.string(),
});
export type LoginEvent = z.infer<typeof loginEventSchema>;
export const loginHistorySchema = z.object({ logins: z.array(loginEventSchema) });
export type LoginHistory = z.infer<typeof loginHistorySchema>;
export const endSessionsResponseSchema = z.object({ ended: z.number().int() });
export type EndSessionsResponse = z.infer<typeof endSessionsResponseSchema>;

// «Активные сеансы»: мои устройства. place — IP, скрытый наполовину; current — это устройство
export const accountSessionSchema = z.object({
  // Метка сеанса (не сам его идентификатор) — для «Завершить»
  id: z.string(),
  // null — сеанс начат до того, как сервер стал запоминать устройство
  device: z.string().nullable(),
  place: z.string().nullable(),
  lastActiveAt: z.iso.datetime(),
  current: z.boolean(),
});
export type AccountSession = z.infer<typeof accountSessionSchema>;
export const accountSessionsResponseSchema = z.object({ sessions: z.array(accountSessionSchema) });
export type AccountSessionsResponse = z.infer<typeof accountSessionsResponseSchema>;

export const LOGIN_HISTORY_MAX = 50;
// Сколько минут после последнего действия человек считается «в сети»
export const ONLINE_MINUTES = 5;
