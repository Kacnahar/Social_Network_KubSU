import { z } from 'zod';
import { lastSeenSchema } from '../core/friends';
import { AD_TYPES } from '../ads/ads';
import { roleSchema } from '../core/roles';

// Модуль «Личные сообщения»: переписка один на один. Групповых чатов нет.
// Здесь только открытый профиль соцсети — ника комнат и personaId не бывает никогда (жёсткое правило 1).

export const MESSAGE_TEXT_MAX = 4000;
export const MESSAGE_ATTACHMENTS_MAX = 10;
export const MESSAGES_PAGE_SIZE = 40;
export const CONVERSATIONS_PAGE_SIZE = 30;
export const MESSAGE_MEDIA_PAGE_SIZE = 60;
// Файл в сообщении: не больше 20 МБ, только документы и архивы
export const MESSAGE_FILE_MAX_BYTES = 20 * 1024 * 1024;
export const MESSAGE_FILE_NAME_MAX = 120;
export const MESSAGE_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/zip',
  'text/plain',
] as const;
export const MESSAGE_REACTIONS = ['👍', '❤️', '😂', '🔥', '😮', '🙏'] as const;

// Кто «печатает…»: событие живёт столько, потом гаснет само
export const TYPING_TTL_MS = 5000;

// Почему нельзя написать: блокировка (без уточнения, в какую сторону), «только друзья», «никто», гость
export const CANNOT_WRITE_REASONS = ['blocked', 'friends_only', 'nobody', 'guest'] as const;
export const cannotWriteReasonSchema = z.enum(CANNOT_WRITE_REASONS);
export type CannotWriteReason = z.infer<typeof cannotWriteReasonSchema>;

// Собеседник. Роль нужна только для значка «Преподаватель» (значка «Студент» в сообщениях нет)
export const messagePeerSchema = z.object({
  profileId: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  role: roleSchema,
  username: z.string().nullable(),
  lastSeen: lastSeenSchema,
});
export type MessagePeer = z.infer<typeof messagePeerSchema>;

// Карточка «поделился»: публикация, профиль, событие Афиши или объявление (его прикрепляет «Написать» на странице объявления). available: false — удалено или скрыто от меня
export const shareCardSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('post'),
    id: z.string(),
    available: z.boolean(),
    authorName: z.string().nullable(),
    authorAvatarUrl: z.string().nullable(),
    text: z.string().nullable(),
    photoUrl: z.string().nullable(),
  }),
  z.object({
    type: z.literal('profile'),
    id: z.string(),
    available: z.boolean(),
    displayName: z.string().nullable(),
    avatarUrl: z.string().nullable(),
    username: z.string().nullable(),
    role: roleSchema.nullable(),
  }),
  z.object({
    type: z.literal('ad'),
    id: z.string(),
    available: z.boolean(),
    adType: z.enum(AD_TYPES).nullable(),
    title: z.string().nullable(),
    price: z.number().nullable(),
    photoUrl: z.string().nullable(),
  }),
  z.object({
    type: z.literal('event'),
    id: z.string(),
    available: z.boolean(),
    title: z.string().nullable(),
    startsAt: z.iso.datetime().nullable(),
    place: z.string().nullable(),
  }),
]);
export type ShareCard = z.infer<typeof shareCardSchema>;
export const SHARE_TYPES = ['post', 'profile', 'event', 'ad'] as const;
export type ShareType = (typeof SHARE_TYPES)[number];

export const messageAttachmentSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('photo'), mediaId: z.string(), url: z.string(), width: z.number().int(), height: z.number().int() }),
  // Файл скачивается только участниками переписки: GET /v1/messages/files/:fileId с входом
  z.object({ kind: z.literal('file'), fileId: z.string(), name: z.string(), size: z.number().int(), mime: z.string() }),
]);
export type MessageAttachment = z.infer<typeof messageAttachmentSchema>;

// GIF: у тестовых плиток (без ключа GIPHY) адресов нет
export const messageGifSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().max(140),
  url: z.string().max(500).nullable(),
  previewUrl: z.string().max(500).nullable(),
  width: z.number().int().min(1).max(4000),
  height: z.number().int().min(1).max(4000),
});
export type MessageGif = z.infer<typeof messageGifSchema>;

export const messageReplySchema = z.object({
  messageId: z.string(),
  mine: z.boolean(),
  senderName: z.string(),
  // Текст или подпись вложения ('photo' | 'file' | 'gif' | 'share'), если текста нет
  text: z.string().nullable(),
  kind: z.enum(['text', 'photo', 'file', 'gif', 'share']),
});
export type MessageReply = z.infer<typeof messageReplySchema>;

export const directMessageSchema = z.object({
  messageId: z.string(),
  conversationId: z.string(),
  // Метка от приложения для «оптимистичной» отправки: по ней приложение узнаёт своё сообщение
  clientId: z.string().nullable(),
  senderProfileId: z.string(),
  mine: z.boolean(),
  text: z.string().nullable(),
  attachments: z.array(messageAttachmentSchema),
  gif: messageGifSchema.nullable(),
  share: shareCardSchema.nullable(),
  replyTo: messageReplySchema.nullable(),
  forwardedFrom: z.string().nullable(),
  // Реакции: по одной от каждого из двоих
  reactions: z.array(z.object({ emoji: z.string(), mine: z.boolean() })),
  // Для своих: собеседник прочитал
  read: z.boolean(),
  editedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
});
export type DirectMessage = z.infer<typeof directMessageSchema>;

export const conversationSchema = z.object({
  conversationId: z.string(),
  peer: messagePeerSchema,
  lastMessage: directMessageSchema.nullable(),
  unread: z.number().int().min(0),
  muted: z.boolean(),
  canWrite: z.boolean(),
  cannotWriteReason: cannotWriteReasonSchema.nullable(),
  updatedAt: z.iso.datetime(),
});
export type Conversation = z.infer<typeof conversationSchema>;

export const conversationsPageSchema = z.object({
  conversations: z.array(conversationSchema),
  nextCursor: z.string().nullable(),
});
export type ConversationsPage = z.infer<typeof conversationsPageSchema>;

// История: старые → новые; nextCursor — для подгрузки более старых
export const messagesPageSchema = z.object({
  messages: z.array(directMessageSchema),
  nextCursor: z.string().nullable(),
});
export type MessagesPage = z.infer<typeof messagesPageSchema>;

export const openConversationRequestSchema = z.object({ profileId: z.uuid() });
export type OpenConversationRequest = z.infer<typeof openConversationRequestSchema>;

// Имя файла — как его назвал отправитель (у фото не нужно)
const attachmentRef = z.object({ kind: z.enum(['photo', 'file']), id: z.uuid(), name: z.string().max(255).optional() });

export const sendMessageRequestSchema = z
  .object({
    clientId: z.string().regex(/^[A-Za-z0-9_-]{6,64}$/),
    text: z.string().max(MESSAGE_TEXT_MAX).optional(),
    replyToId: z.uuid().optional(),
    attachments: z.array(attachmentRef).max(MESSAGE_ATTACHMENTS_MAX).optional(),
    gif: messageGifSchema.optional(),
    share: z.object({ type: z.enum(SHARE_TYPES), id: z.uuid() }).optional(),
    // Переслать моё или чужое сообщение из моей переписки
    forwardOf: z.uuid().optional(),
  })
  .refine((body) => Boolean(body.text?.trim()) || (body.attachments?.length ?? 0) > 0 || body.gif || body.share || body.forwardOf, {
    message: 'Пустое сообщение',
  });
export type SendMessageRequest = z.input<typeof sendMessageRequestSchema>;
export type SendMessageInput = z.output<typeof sendMessageRequestSchema>;

export const editMessageRequestSchema = z.object({ text: z.string().trim().min(1).max(MESSAGE_TEXT_MAX) });
export type EditMessageRequest = z.infer<typeof editMessageRequestSchema>;

export const deleteMessageRequestSchema = z.object({ forAll: z.boolean() });
export type DeleteMessageRequest = z.infer<typeof deleteMessageRequestSchema>;

export const reactMessageRequestSchema = z.object({ emoji: z.enum(MESSAGE_REACTIONS).nullable() });
export type ReactMessageRequest = z.infer<typeof reactMessageRequestSchema>;

export const readConversationRequestSchema = z.object({ messageId: z.uuid() });
export type ReadConversationRequest = z.infer<typeof readConversationRequestSchema>;

export const muteConversationRequestSchema = z.object({ muted: z.boolean() });
export type MuteConversationRequest = z.infer<typeof muteConversationRequestSchema>;

export const messagesUnreadSchema = z.object({ count: z.number().int().min(0) });
export type MessagesUnread = z.infer<typeof messagesUnreadSchema>;

export const uploadMessageFileResponseSchema = z.object({ fileId: z.string(), name: z.string(), size: z.number().int(), mime: z.string() });
export type UploadMessageFileResponse = z.infer<typeof uploadMessageFileResponseSchema>;

// «Медиафайлы» переписки: фото, файлы, ссылки из текста
export const MESSAGE_MEDIA_KINDS = ['photos', 'files', 'links'] as const;
export const messageMediaKindSchema = z.enum(MESSAGE_MEDIA_KINDS);
export type MessageMediaKind = z.infer<typeof messageMediaKindSchema>;
export const messageMediaItemSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('photo'), messageId: z.string(), mediaId: z.string(), url: z.string(), width: z.number().int(), height: z.number().int(), createdAt: z.iso.datetime() }),
  z.object({ kind: z.literal('file'), messageId: z.string(), fileId: z.string(), name: z.string(), size: z.number().int(), mime: z.string(), createdAt: z.iso.datetime() }),
  z.object({ kind: z.literal('link'), messageId: z.string(), url: z.string(), createdAt: z.iso.datetime() }),
]);
export type MessageMediaItem = z.infer<typeof messageMediaItemSchema>;
export const messageMediaPageSchema = z.object({ items: z.array(messageMediaItemSchema), nextCursor: z.string().nullable() });
export type MessageMediaPage = z.infer<typeof messageMediaPageSchema>;

// Ссылки в тексте сообщения (для вкладки «Ссылки»)
const LINK_RE = /\bhttps?:\/\/[^\s<>"'«»]+/gi;
export function extractLinks(text: string | null | undefined): string[] {
  if (!text) return [];
  return [...new Set((text.match(LINK_RE) ?? []).map((link) => link.replace(/[.,!?;:)\]]+$/, '')))].slice(0, 20);
}

// ---------- Живое соединение (WebSocket /v1/messages/ws) ----------

// Приложение → сервер. Первым сообщением — вход с токеном (в адресе токен не передаём)
export const clientEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('auth'), token: z.string().min(1).max(512) }),
  // Открыт экран переписки (пока открыт — push о ней не приходит); null — закрыт
  z.object({ type: z.literal('open'), conversationId: z.uuid().nullable() }),
  z.object({ type: z.literal('typing'), conversationId: z.uuid() }),
  z.object({ type: z.literal('ping') }),
]);
export type ClientEvent = z.infer<typeof clientEventSchema>;

// Сервер → приложение. Сообщения приходят без чужих данных: приложение само получает своё представление (mine, read)
export const serverEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('ready') }),
  z.object({ type: z.literal('pong') }),
  z.object({ type: z.literal('message'), message: directMessageSchema }),
  z.object({ type: z.literal('message_updated'), message: directMessageSchema }),
  z.object({ type: z.literal('message_deleted'), conversationId: z.string(), messageId: z.string() }),
  // Собеседник прочитал всё до этого времени
  z.object({ type: z.literal('read'), conversationId: z.string(), readAt: z.iso.datetime() }),
  z.object({ type: z.literal('typing'), conversationId: z.string() }),
  z.object({ type: z.literal('presence'), profileId: z.string(), lastSeen: lastSeenSchema }),
  // Переписку изменили на другом моём устройстве или у собеседника (очистил, без звука, блокировка): перечитать
  z.object({ type: z.literal('conversation'), conversationId: z.string() }),
  // Изменилось число непрочитанных
  z.object({ type: z.literal('unread') }),
]);
export type ServerEvent = z.infer<typeof serverEventSchema>;
