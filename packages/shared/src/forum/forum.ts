import { z } from 'zod';
import { authorSchema } from '../core/author';

// Модуль «Форум»: темы по разделам и сообщения в них. Всё от имени открытого профиля.

export const FORUM_CATEGORY_IDS = ['study', 'dorm', 'faculty', 'questions', 'jobs', 'offtopic'] as const;
export type ForumCategoryId = (typeof FORUM_CATEGORY_IDS)[number];

export const FORUM_TITLE_MAX = 100;
export const FORUM_TEXT_MAX = 1000;
export const FORUM_PHOTOS_MAX = 4;
export const FORUM_MESSAGE_MAX = 500;
export const FORUM_TOPICS_LIMIT = 200;
export const FORUM_MESSAGES_LIMIT = 1000;

// Вложения сообщения по скрепке: фото (как обычные фото, до 10 МБ) и файлы (PDF, Word, Excel, PowerPoint, ZIP, текст)
export const FORUM_ATTACHMENTS_MAX = 4;
export const FORUM_FILE_MAX_BYTES = 10 * 1024 * 1024;

// Таймер темы: через сколько она закроется (писать нельзя), ещё через FORUM_GRACE_DAYS дня — удалится совсем.
// '2m' — только при разработке: закрытие через 2 минуты и удаление ещё через 3 минуты (сервер в продакшене не примет)
export const FORUM_LIFETIMES = ['1d', '3d', '7d', '14d', '30d'] as const;
export const FORUM_DEV_LIFETIME = '2m';
export const forumLifetimeSchema = z.enum([...FORUM_LIFETIMES, FORUM_DEV_LIFETIME]);
export type ForumLifetime = z.infer<typeof forumLifetimeSchema>;
export const FORUM_DEFAULT_LIFETIME: ForumLifetime = '7d';
export const FORUM_GRACE_DAYS = 3;
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
// Сколько тема открыта и сколько живёт после закрытия
export const forumLifetimeMs = (lifetime: ForumLifetime): number => (lifetime === FORUM_DEV_LIFETIME ? 2 * MINUTE : Number(lifetime.slice(0, -1)) * DAY);
export const forumGraceMs = (lifetime: ForumLifetime): number => (lifetime === FORUM_DEV_LIFETIME ? 3 * MINUTE : FORUM_GRACE_DAYS * DAY);
// Продлить можно не дальше, чем на самый длинный срок от сегодняшнего дня
export const FORUM_MAX_OPEN_MS = 30 * DAY;

export const forumTopicSchema = z.object({
  topicId: z.string(),
  category: z.enum(FORUM_CATEGORY_IDS),
  title: z.string(),
  text: z.string(),
  author: authorSchema,
  photos: z.array(z.object({ url: z.string(), width: z.number().int(), height: z.number().int() })),
  pinned: z.boolean(),
  isQuestion: z.boolean(),
  // Лучший ответ на вопрос (отмечает автор темы)
  bestMessageId: z.string().nullable(),
  likeCount: z.number().int(),
  likedByMe: z.boolean(),
  messageCount: z.number().int(),
  createdAt: z.iso.datetime(),
  // Когда закроется (писать станет нельзя) и когда удалится совсем
  closesAt: z.iso.datetime(),
  deletesAt: z.iso.datetime(),
  closed: z.boolean(),
  canDelete: z.boolean(),
  // Продлить таймер может автор темы и админ
  canExtend: z.boolean(),
});
export type ForumTopic = z.infer<typeof forumTopicSchema>;

export const forumAttachmentSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('photo'), url: z.string(), width: z.number().int(), height: z.number().int() }),
  // Файл скачивается через GET /v1/forum/files/:fileId (только вошедшим, кто видит тему)
  z.object({ kind: z.literal('file'), fileId: z.string(), name: z.string(), size: z.number().int(), mime: z.string() }),
]);
export type ForumAttachment = z.infer<typeof forumAttachmentSchema>;

export const forumMessageSchema = z.object({
  messageId: z.string(),
  topicId: z.string(),
  // На какое сообщение это ответ (цитата); null — ответ на саму тему или цитируемое удалено
  parentId: z.string().nullable(),
  author: authorSchema,
  text: z.string(),
  attachments: z.array(forumAttachmentSchema),
  likeCount: z.number().int(),
  likedByMe: z.boolean(),
  createdAt: z.iso.datetime(),
  canDelete: z.boolean(),
  // Сообщение от того, с кем у меня блокировка (в любую сторону): текст не приходит, показывается заглушка
  fromBlocked: z.boolean(),
});
export type ForumMessage = z.infer<typeof forumMessageSchema>;

// canCreateTopic — может ли смотрящий создать тему (подтверждённый студент, преподаватель или админ)
export const forumTopicsResponseSchema = z.object({ topics: z.array(forumTopicSchema), canCreateTopic: z.boolean() });
export type ForumTopicsResponse = z.infer<typeof forumTopicsResponseSchema>;

export const forumThreadSchema = z.object({ topic: forumTopicSchema, messages: z.array(forumMessageSchema) });
export type ForumThread = z.infer<typeof forumThreadSchema>;

export const createForumTopicRequestSchema = z.object({
  category: z.enum(FORUM_CATEGORY_IDS),
  title: z.string().trim().min(1).max(FORUM_TITLE_MAX),
  text: z.string().trim().max(FORUM_TEXT_MAX).default(''),
  // Фото, загруженные через POST /v1/media?purpose=forum
  photoMediaIds: z
    .array(z.uuid())
    .max(FORUM_PHOTOS_MAX)
    .default([])
    .refine((ids) => new Set(ids).size === ids.length, { message: 'Одно фото нельзя прикрепить дважды' }),
  isQuestion: z.boolean().default(false),
  lifetime: forumLifetimeSchema.default(FORUM_DEFAULT_LIFETIME),
});
export type CreateForumTopicRequest = z.input<typeof createForumTopicRequestSchema>;

// Вложение при отправке: фото (POST /v1/media?purpose=forum) или файл (POST /v1/forum/files)
// name — имя файла, как его увидят другие (сервер очистит и поправит расширение по настоящему типу)
export const forumAttachmentRefSchema = z.object({ kind: z.enum(['photo', 'file']), id: z.uuid(), name: z.string().max(300).optional() });

// Текст можно не писать, если есть вложения
export const createForumMessageRequestSchema = z
  .object({
    text: z.string().trim().max(FORUM_MESSAGE_MAX).default(''),
    parentId: z.uuid().nullable().default(null),
    attachments: z
      .array(forumAttachmentRefSchema)
      .max(FORUM_ATTACHMENTS_MAX)
      .default([])
      .refine((list) => new Set(list.map((item) => item.id)).size === list.length, { message: 'Одно вложение нельзя прикрепить дважды' }),
  })
  .refine((body) => body.text.length > 0 || body.attachments.length > 0, { message: 'Напишите сообщение или прикрепите файл', path: ['text'] });
export type CreateForumMessageRequest = z.input<typeof createForumMessageRequestSchema>;

export const bestMessageRequestSchema = z.object({ messageId: z.uuid().nullable() });
export type BestMessageRequest = z.infer<typeof bestMessageRequestSchema>;

export const extendForumTopicRequestSchema = z.object({ lifetime: forumLifetimeSchema });
export type ExtendForumTopicRequest = z.infer<typeof extendForumTopicRequestSchema>;

export const uploadForumFileResponseSchema = z.object({ fileId: z.string(), name: z.string(), size: z.number().int(), mime: z.string() });
export type UploadForumFileResponse = z.infer<typeof uploadForumFileResponseSchema>;

// Живая тема: WebSocket /v1/forum/topics/:topicId/live, первым сообщением — токен.
// Сервер шлёт: ready; новое сообщение (уже «глазами» смотрящего); удалённое сообщение;
// «тема изменилась» (лучший ответ, продление — перечитать тему); «тема удалена»
export const forumLiveAuthSchema = z.object({ token: z.string().min(1).max(500) });
export const forumLiveEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('ready') }),
  z.object({ type: z.literal('message_added'), message: forumMessageSchema }),
  z.object({ type: z.literal('message_removed'), messageId: z.string() }),
  z.object({ type: z.literal('topic_changed') }),
  z.object({ type: z.literal('topic_removed') }),
]);
export type ForumLiveEvent = z.infer<typeof forumLiveEventSchema>;
