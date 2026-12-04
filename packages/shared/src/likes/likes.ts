import { z } from 'zod';
import { authorSchema } from '../core/author';

// «Мне нравится»: всё, что я лайкнул. Каждый пункт ведёт туда, где лежит оригинал.

export const LIKE_TARGETS = ['post', 'comment', 'forum_topic', 'forum_message'] as const;
export type LikeTarget = (typeof LIKE_TARGETS)[number];

export const LIKES_FILTERS = ['all', 'post', 'comment', 'forum'] as const;
export type LikesFilter = (typeof LIKES_FILTERS)[number];

export const LIKES_PAGE_SIZE = 20;
export const LIKE_TEXT_MAX = 100;

export const likedItemSchema = z.object({
  type: z.enum(LIKE_TARGETS),
  id: z.string(),
  // Первые знаки текста (у темы форума — заголовок); пусто, если в записи только фото
  text: z.string(),
  author: authorSchema,
  previewUrl: z.string().nullable(),
  likedAt: z.iso.datetime(),
  // Куда переходить: пост (у комментария — пост, под которым он) или тема форума (у сообщения — тема с ним)
  postId: z.string().nullable(),
  topicId: z.string().nullable(),
  // Для комментария — начало текста поста, для сообщения форума — название темы
  contextTitle: z.string().nullable(),
});
export type LikedItem = z.infer<typeof likedItemSchema>;

export const likesPageSchema = z.object({
  // Новые лайки сверху
  items: z.array(likedItemSchema),
  nextCursor: z.string().nullable(),
});
export type LikesPage = z.infer<typeof likesPageSchema>;

export const likedItemResponseSchema = z.object({ item: likedItemSchema });
export type LikedItemResponse = z.infer<typeof likedItemResponseSchema>;
