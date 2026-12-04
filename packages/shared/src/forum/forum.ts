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
  canDelete: z.boolean(),
});
export type ForumTopic = z.infer<typeof forumTopicSchema>;

export const forumMessageSchema = z.object({
  messageId: z.string(),
  topicId: z.string(),
  // На какое сообщение это ответ (цитата); null — ответ на саму тему или цитируемое удалено
  parentId: z.string().nullable(),
  author: authorSchema,
  text: z.string(),
  likeCount: z.number().int(),
  likedByMe: z.boolean(),
  createdAt: z.iso.datetime(),
  canDelete: z.boolean(),
  // Сообщение от того, с кем у меня блокировка (в любую сторону): текст не приходит, показывается заглушка
  fromBlocked: z.boolean(),
});
export type ForumMessage = z.infer<typeof forumMessageSchema>;

export const forumTopicsResponseSchema = z.object({ topics: z.array(forumTopicSchema) });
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
});
export type CreateForumTopicRequest = z.input<typeof createForumTopicRequestSchema>;

export const createForumMessageRequestSchema = z.object({
  text: z.string().trim().min(1).max(FORUM_MESSAGE_MAX),
  parentId: z.uuid().nullable().default(null),
});
export type CreateForumMessageRequest = z.input<typeof createForumMessageRequestSchema>;

export const bestMessageRequestSchema = z.object({ messageId: z.uuid().nullable() });
export type BestMessageRequest = z.infer<typeof bestMessageRequestSchema>;
