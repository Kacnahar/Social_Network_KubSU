// Запросы МОДУЛЯ «Посты»: посты, лайки, комментарии, жалобы.
// Работают только с открытым профилем; ника комнат и personaId здесь не бывает.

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
} from '@app/shared';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { ApiError } from '../../core/errors';
import { authenticate } from '../../core/auth/service';
import type { MediaStorage } from '../../core/media/storage';
import type { EventBus } from '../../core/events';
import { pushToProfiles, type PushGateway } from '../../core/push/service';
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
  report,
  setLike,
} from './service';
import { handleCommentsSocket, publishCommentEvent } from './live';

const idParam = z.uuid();
const cursorQuery = z.string().max(100).optional();

// push: null — уведомления выключены
export type PostsDeps = { db: Db; media: MediaStorage; push: PushGateway | null; events: EventBus };

// Сколько push-сервис держит уведомление о комментарии, если телефон не в сети
const COMMENT_PUSH_TTL_SECONDS = 24 * 60 * 60;

export function registerPostsRoutes(app: FastifyInstance, { db, media, push, events }: PostsDeps): void {
  const POSTS = `${API_PREFIX}/posts`;
  const accountOf = async (request: FastifyRequest) => (await authenticate(db, request.headers.authorization)).accountId;
  // Смотреть может любой вошедший, в том числе гость
  const viewerOf = async (request: FastifyRequest) => findProfileId(db, await accountOf(request));

  // ---------- Посты ----------

  app.post(POSTS, async (request): Promise<Post> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'publish', 'new');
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
        const me = await requireProfile(db, await accountOf(request), 'react', liked ? 'new' : undefined);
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

  // Реальное время: приложение подключается по WebSocket и первым сообщением присылает токен
  app.route<{ Params: { postId: string } }>({
    method: 'GET',
    url: `${POSTS}/:postId/comments/live`,
    // Обычный запрос сюда — ошибка: адрес только для WebSocket
    handler: async (request) => {
      await accountOf(request);
      throw new ApiError(400, 'validation_error', 'Этот адрес работает только через WebSocket');
    },
    wsHandler: (socket, request) => {
      const postId = idParam.safeParse(request.params.postId);
      if (!postId.success) return socket.close(4404, 'not_found');
      handleCommentsSocket({ db, events, log: app.log }, socket, postId.data);
    },
  });

  app.get<{ Params: { commentId: string }; Querystring: { after?: string } }>(
    `${POSTS}/comments/:commentId/replies`,
    async (request): Promise<CommentRepliesPage> => {
      const viewer = await viewerOf(request);
      return listReplies(db, idParam.parse(request.params.commentId), cursorQuery.parse(request.query.after), viewer);
    },
  );

  app.post<{ Params: { postId: string } }>(`${POSTS}/:postId/comments`, async (request): Promise<Comment> => {
    const me = await requireProfile(db, await accountOf(request), 'react', 'new');
    const postId = idParam.parse(request.params.postId);
    const { comment, notices, postAuthorId } = await addComment(db, me, postId, createCommentRequestSchema.parse(request.body));
    // Всем, у кого открыт этот пост
    publishCommentEvent({ events, log: app.log }, postId, postAuthorId, { type: 'comment_added', comment });
    // Уведомления не задерживают ответ и не ломают его. В тексте нет ни имён, ни слов комментария
    if (push && notices.length > 0) {
      const deps = { db, push, onError: (error: unknown) => app.log.error(error) };
      void Promise.all(
        notices.map((notice) =>
          pushToProfiles(
            deps,
            [notice.profileId],
            notice.kind === 'reply'
              ? { title: 'Вам ответили', body: 'На ваш комментарий ответили', url: `/posts/${postId}` }
              : { title: 'Новый комментарий', body: 'Ваш пост прокомментировали', url: `/posts/${postId}` },
            COMMENT_PUSH_TTL_SECONDS,
            new Date(),
          ),
        ),
      ).catch(deps.onError);
    }
    return comment;
  });

  app.delete<{ Params: { commentId: string } }>(`${POSTS}/comments/:commentId`, async (request): Promise<OkResponse> => {
    const me = await requireProfile(db, await accountOf(request), 'react');
    const commentId = idParam.parse(request.params.commentId);
    const removed = await deleteComment(db, me, commentId);
    publishCommentEvent({ events, log: app.log }, removed.postId, removed.postAuthorId, { type: 'comment_removed', commentId });
    return { ok: true };
  });

  // ---------- Жалобы: может любой вошедший, включая гостя ----------

  app.post<{ Params: { postId: string } }>(`${POSTS}/:postId/report`, async (request): Promise<OkResponse> => {
    const reporter = await viewerOf(request);
    const { reason } = reportRequestSchema.parse(request.body ?? {});
    await report(db, reporter, { type: 'post', id: idParam.parse(request.params.postId) }, reason);
    return { ok: true };
  });

  app.post<{ Params: { commentId: string } }>(`${POSTS}/comments/:commentId/report`, async (request): Promise<OkResponse> => {
    const reporter = await viewerOf(request);
    const { reason } = reportRequestSchema.parse(request.body ?? {});
    await report(db, reporter, { type: 'comment', id: idParam.parse(request.params.commentId) }, reason);
    return { ok: true };
  });
}
