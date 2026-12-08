// Запросы МОДУЛЯ «Посты»: посты, лайки, комментарии, жалобы.
// Работают только с открытым профилем; ника комнат и personaId здесь не бывает.

import { hitLimit } from '../../core/limits';
import {
  API_PREFIX,
  createCommentRequestSchema,
  createPostRequestSchema,
  reportRequestSchema,
  type Comment,
  type CommentRepliesPage,
  type CommentsPage,
  type LikeResponse,
  type OkResponse,
  type Post,
  type PostsPage,
  type ProfileRepliesPage,
} from '@app/shared';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { ApiError, validationError } from '../../core/errors';
import { authenticate } from '../../core/auth/service';
import type { MediaStorage } from '../../core/media/storage';
import type { RealtimeBus } from '../../core/realtime/bus';
import { findProfileId, requireProfile } from '../../core/profile/service';
import type { Db } from '../../db/client';
import {
  addComment,
  createPost,
  deleteComment,
  deletePost,
  getPost,
  listComments,
  listReplies,
  listProfilePosts,
  listProfileReplies,
  report,
  setCommentLike,
  setLike,
} from './service';
import { handleCommentsSocket, publishCommentEvent } from './live';

const idParam = z.uuid();
const cursorQuery = z.string().max(100).optional();

// bus — общая рассылка живых событий (core/realtime): новые и удалённые комментарии
export type PostsDeps = { db: Db; media: MediaStorage; bus: RealtimeBus };

export function registerPostsRoutes(app: FastifyInstance, { db, media, bus }: PostsDeps): void {
  const POSTS = `${API_PREFIX}/posts`;
  const accountOf = async (request: FastifyRequest) => (await authenticate(db, request.headers.authorization)).accountId;
  // Смотреть может любой вошедший, в том числе гость
  const viewerOf = async (request: FastifyRequest) => findProfileId(db, await accountOf(request));

  // ---------- Посты ----------

  app.post(POSTS, async (request): Promise<Post> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'publish', 'new');
    hitLimit('post', accountId);
    const input = createPostRequestSchema.parse(request.body);
    return createPost(db, me, accountId, input);
  });

  app.get<{ Params: { postId: string } }>(`${POSTS}/:postId`, async (request): Promise<Post> => {
    const viewer = await viewerOf(request);
    return getPost(db, idParam.parse(request.params.postId), viewer);
  });

  app.delete<{ Params: { postId: string } }>(`${POSTS}/:postId`, async (request): Promise<OkResponse> => {
    const me = await requireProfile(db, await accountOf(request), 'publish');
    await deletePost({ db, media }, me, idParam.parse(request.params.postId));
    return { ok: true };
  });

  app.get<{ Params: { profileId: string }; Querystring: { before?: string } }>(
    `${API_PREFIX}/profiles/:profileId/posts`,
    async (request): Promise<PostsPage> => {
      const viewer = await viewerOf(request);
      return listProfilePosts(db, idParam.parse(request.params.profileId), cursorQuery.parse(request.query.before), viewer);
    },
  );

  app.get<{ Params: { profileId: string }; Querystring: { before?: string } }>(
    `${API_PREFIX}/profiles/:profileId/replies`,
    async (request): Promise<ProfileRepliesPage> => {
      const viewer = await viewerOf(request);
      return listProfileReplies(db, idParam.parse(request.params.profileId), cursorQuery.parse(request.query.before), viewer);
    },
  );

  // ---------- Лайки ----------

  for (const [method, liked] of [
    ['PUT', true],
    ['DELETE', false],
  ] as const) {
    app.route<{ Params: { postId: string } }>({
      method,
      url: `${POSTS}/:postId/like`,
      handler: async (request): Promise<LikeResponse> => {
        // Снять свой лайк можно и при бане, поставить новый — нельзя
        const accountId = await accountOf(request);
        const me = await requireProfile(db, accountId, 'react', liked ? 'new' : undefined);
        hitLimit('like', accountId);
        return setLike(db, me, idParam.parse(request.params.postId), liked);
      },
    });
  }

  // ---------- Комментарии ----------

  app.get<{ Params: { postId: string }; Querystring: { after?: string } }>(
    `${POSTS}/:postId/comments`,
    async (request): Promise<CommentsPage> => {
      const viewer = await viewerOf(request);
      return listComments(db, idParam.parse(request.params.postId), cursorQuery.parse(request.query.after), viewer);
    },
  );

  app.get<{ Params: { commentId: string }; Querystring: { after?: string } }>(
    `${POSTS}/comments/:commentId/replies`,
    async (request): Promise<CommentRepliesPage> => {
      const viewer = await viewerOf(request);
      return listReplies(db, idParam.parse(request.params.commentId), cursorQuery.parse(request.query.after), viewer);
    },
  );

  app.post<{ Params: { postId: string } }>(`${POSTS}/:postId/comments`, async (request): Promise<Comment> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'react', 'new');
    hitLimit('comment', accountId);
    const postId = idParam.parse(request.params.postId);
    const { comment, postAuthorId } = await addComment(db, me, postId, createCommentRequestSchema.parse(request.body));
    // Всем, у кого открыт этот пост
    publishCommentEvent({ bus, log: app.log }, postId, postAuthorId, { type: 'comment_added', comment });
    return comment;
  });

  app.delete<{ Params: { commentId: string } }>(`${POSTS}/comments/:commentId`, async (request): Promise<OkResponse> => {
    const me = await requireProfile(db, await accountOf(request), 'react');
    const commentId = idParam.parse(request.params.commentId);
    const removed = await deleteComment(db, me, commentId);
    publishCommentEvent({ bus, log: app.log }, removed.postId, removed.postAuthorId, { type: 'comment_removed', commentId });
    return { ok: true };
  });

  for (const [method, liked] of [
    ['PUT', true],
    ['DELETE', false],
  ] as const) {
    app.route<{ Params: { commentId: string } }>({
      method,
      url: `${POSTS}/comments/:commentId/like`,
      handler: async (request): Promise<LikeResponse> => {
        const accountId = await accountOf(request);
        const me = await requireProfile(db, accountId, 'react', liked ? 'new' : undefined);
        hitLimit('like', accountId);
        return setCommentLike(db, me, idParam.parse(request.params.commentId), liked);
      },
    });
  }

  // ---------- Жалобы: может любой вошедший, включая гостя ----------

  app.post<{ Params: { postId: string } }>(`${POSTS}/:postId/report`, async (request): Promise<OkResponse> => {
    const accountId = await accountOf(request);
    const reporter = await findProfileId(db, accountId);
    hitLimit('report', accountId);
    const { reason } = reportRequestSchema.parse(request.body ?? {});
    await report(db, reporter, { type: 'post', id: idParam.parse(request.params.postId) }, reason);
    return { ok: true };
  });

  app.post<{ Params: { commentId: string } }>(`${POSTS}/comments/:commentId/report`, async (request): Promise<OkResponse> => {
    const accountId = await accountOf(request);
    const reporter = await findProfileId(db, accountId);
    hitLimit('report', accountId);
    const { reason } = reportRequestSchema.parse(request.body ?? {});
    await report(db, reporter, { type: 'comment', id: idParam.parse(request.params.commentId) }, reason);
    return { ok: true };
  });
}

// Реальное время комментариев. Отдельно от остальных адресов: WebSocket (@fastify/websocket) подключает модуль
// сообщений, а адрес с wsHandler должен регистрироваться после него — поэтому вызывается в app.ts после сообщений
export function registerCommentsLiveRoute(app: FastifyInstance, { db, bus }: Pick<PostsDeps, 'db' | 'bus'>): void {
  const POSTS = `${API_PREFIX}/posts`;
  const accountOf = async (request: FastifyRequest) => (await authenticate(db, request.headers.authorization)).accountId;
  void app.register(async (scope) => {
    // Реальное время: приложение подключается по WebSocket и первым сообщением присылает токен
    scope.route<{ Params: { postId: string } }>({
      method: 'GET',
      url: `${POSTS}/:postId/comments/live`,
      // Обычный запрос сюда — ошибка: адрес только для WebSocket
      handler: async (request) => {
        await accountOf(request);
        throw validationError();
      },
      wsHandler: (socket, request) => {
        const postId = idParam.safeParse(request.params.postId);
        if (!postId.success) return socket.close(4404, 'not_found');
        handleCommentsSocket({ db, bus, log: app.log }, socket, postId.data);
      },
    });
  });
}
