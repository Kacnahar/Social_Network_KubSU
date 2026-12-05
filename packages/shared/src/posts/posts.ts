import { z } from 'zod';
import { gifSchema } from '../core/gifs';
import { authorSchema } from '../core/author';

export const POST_TEXT_MAX = 5000;
export const POST_PHOTOS_MAX = 10;
export const COMMENT_TEXT_MAX = 1000;
export const REPORT_REASON_MAX = 500;
export const POSTS_PAGE_SIZE = 20;
// Верхних комментариев в одной порции
export const COMMENTS_PAGE_SIZE = 20;
// Сколько первых ответов ветки приходит сразу вместе с верхним комментарием
export const COMMENT_REPLIES_PREVIEW = 3;
// Ответов ветки в одной порции по «Показать ещё»
export const COMMENT_REPLIES_PAGE_SIZE = 50;

export const postPhotoSchema = z.object({
  url: z.string(),
  width: z.number().int(),
  height: z.number().int(),
});
export type PostPhoto = z.infer<typeof postPhotoSchema>;

export const postSchema = z.object({
  postId: z.string(),
  author: authorSchema,
  text: z.string(),
  photos: z.array(postPhotoSchema),
  // GIF из gifs.ru (не больше одного и только без фото); нет — null
  gif: gifSchema.nullish(),
  likeCount: z.number().int(),
  likedByMe: z.boolean(),
  commentCount: z.number().int(),
  createdAt: z.iso.datetime(),
  // Можно ли мне удалить этот пост (он мой)
  canDelete: z.boolean(),
});
export type Post = z.infer<typeof postSchema>;

export const createPostRequestSchema = z
  .object({
    text: z.string().trim().max(POST_TEXT_MAX).default(''),
    // Идентификаторы фото, загруженных через POST /v1/media?purpose=post, в нужном порядке
    photoMediaIds: z.array(z.uuid()).max(POST_PHOTOS_MAX).default([]),
    // GIF, выбранный в окне GIF (данные из GET /v1/gifs/*)
    gif: gifSchema.optional(),
  })
  .refine((post) => post.text.length > 0 || post.photoMediaIds.length > 0 || post.gif !== undefined, {
    message: 'Пост не может быть пустым',
  })
  .refine((post) => post.gif === undefined || post.photoMediaIds.length === 0, {
    message: 'GIF и фото вместе прикрепить нельзя',
  })
  .refine((post) => new Set(post.photoMediaIds).size === post.photoMediaIds.length, {
    message: 'Одно фото нельзя прикрепить дважды',
  });
export type CreatePostRequest = z.input<typeof createPostRequestSchema>;

export const postsPageSchema = z.object({
  posts: z.array(postSchema),
  // Передать в ?before=, чтобы получить следующую порцию; null — больше ничего нет
  nextCursor: z.string().nullable(),
});
export type PostsPage = z.infer<typeof postsPageSchema>;

export const likeResponseSchema = z.object({
  likeCount: z.number().int(),
  likedByMe: z.boolean(),
});
export type LikeResponse = z.infer<typeof likeResponseSchema>;

export const commentSchema = z.object({
  commentId: z.string(),
  postId: z.string(),
  // На какой комментарий это ответ; null — комментарий к самому посту
  parentId: z.string().nullable(),
  // Верхний комментарий ветки; null — это он сам и есть
  rootId: z.string().nullable(),
  // null — комментарий удалён, но оставлен в ветке ради ответов
  author: authorSchema.nullable(),
  // Пустой, если комментарий из одного GIF или удалён
  text: z.string(),
  gif: gifSchema.nullish(),
  likeCount: z.number().int(),
  likedByMe: z.boolean(),
  createdAt: z.iso.datetime(),
  // Можно ли мне удалить: это мой комментарий или комментарий под моим постом
  canDelete: z.boolean(),
  // Удалён, но стоит в ветке: показывать «Комментарий удалён»
  deleted: z.boolean(),
  // Сколько прямых ответов
  replyCount: z.number().int(),
  // Комментарий написал автор поста (значок «Автор»)
  isPostAuthor: z.boolean(),
  // Кому ответили: автор родительского комментария; null — это не ответ или родитель удалён
  replyTo: z.object({ profileId: z.string(), displayName: z.string() }).nullable(),
});
export type Comment = z.infer<typeof commentSchema>;

// Верхний комментарий вместе с началом своей ветки
export const commentThreadSchema = commentSchema.extend({
  // Первые ответы ветки (все уровни, от старых к новым)
  replies: z.array(commentSchema),
  // Передать в ?after= запроса ответов, чтобы получить остальные; null — ветка пришла целиком
  repliesCursor: z.string().nullable(),
});
export type CommentThread = z.infer<typeof commentThreadSchema>;

export const createCommentRequestSchema = z
  .object({
    text: z.string().trim().max(COMMENT_TEXT_MAX).default(''),
    gif: gifSchema.optional(),
    // Ответ на комментарий этого же поста
    parentId: z.uuid().optional(),
  })
  .refine((comment) => comment.text.length > 0 || comment.gif !== undefined, {
    message: 'Комментарий не может быть пустым',
  });
export type CreateCommentRequest = z.input<typeof createCommentRequestSchema>;

export const commentsPageSchema = z.object({
  // Верхние комментарии, от старых к новым
  comments: z.array(commentThreadSchema),
  // Передать в ?after=, чтобы получить следующие; null — больше ничего нет
  nextCursor: z.string().nullable(),
});
export type CommentsPage = z.infer<typeof commentsPageSchema>;

// Ответы одной ветки по «Показать ещё»
export const commentRepliesPageSchema = z.object({
  comments: z.array(commentSchema),
  nextCursor: z.string().nullable(),
});
export type CommentRepliesPage = z.infer<typeof commentRepliesPageSchema>;

// ---------- Комментарии в реальном времени (WebSocket /v1/posts/:postId/comments/live) ----------

// Первое сообщение от приложения после подключения
export const commentLiveAuthSchema = z.object({ token: z.string().min(1).max(500) });

// Что присылает сервер: ready — подключение принято; дальше новые и удалённые комментарии этого поста
export const commentLiveEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('ready') }),
  z.object({ type: z.literal('comment_added'), comment: commentSchema }),
  z.object({ type: z.literal('comment_removed'), commentId: z.string() }),
]);
export type CommentLiveEvent = z.infer<typeof commentLiveEventSchema>;

export const reportRequestSchema = z.object({
  reason: z.string().trim().max(REPORT_REASON_MAX).default(''),
});
export type ReportRequest = z.input<typeof reportRequestSchema>;

// Вкладка «Ответы» в профиле: комментарии человека к чужим постам, новые сверху.
// Сверху пост, на который ответили, под ним сам ответ
export const REPLIES_PAGE_SIZE = 20;
export const profileReplySchema = z.object({
  post: postSchema,
  comment: commentSchema,
});
export type ProfileReply = z.infer<typeof profileReplySchema>;
export const profileRepliesPageSchema = z.object({
  replies: z.array(profileReplySchema),
  nextCursor: z.string().nullable(),
});
export type ProfileRepliesPage = z.infer<typeof profileRepliesPageSchema>;
