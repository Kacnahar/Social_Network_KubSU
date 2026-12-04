// Запросы МОДУЛЯ «Форум». Читать может любой вошедший, в том числе гость; писать — студент и преподаватель.
// Работают только с открытым профилем; ника комнат и personaId здесь не бывает.

import {
  API_PREFIX,
  bestMessageRequestSchema,
  createForumMessageRequestSchema,
  createForumTopicRequestSchema,
  type ForumMessage,
  type ForumThread,
  type ForumTopic,
  type ForumTopicsResponse,
  type LikeResponse,
  type OkResponse,
} from '@app/shared';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { findAdmin } from '../../admin/service';
import type { Config } from '../../config';
import { authenticate } from '../../core/auth/service';
import type { MediaStorage } from '../../core/media/storage';
import { findProfileId, requireProfile } from '../../core/profile/service';
import type { Db } from '../../db/client';
import { addMessage, createTopic, deleteMessage, deleteTopic, getThread, listTopics, setBestMessage, setMessageLike, setTopicLike, type Viewer } from './service';

const idParam = z.uuid();

export function registerForumRoutes(app: FastifyInstance, { db, config, media }: { db: Db; config: Config; media: MediaStorage }): void {
  const FORUM = `${API_PREFIX}/forum`;
  const accountOf = async (request: FastifyRequest) => (await authenticate(db, request.headers.authorization)).accountId;
  const viewerOf = async (accountId: string): Promise<Viewer> => ({
    profileId: await findProfileId(db, accountId),
    isAdmin: (await findAdmin(db, config, accountId)) !== null,
  });

  app.get(`${FORUM}/topics`, async (request): Promise<ForumTopicsResponse> => ({ topics: await listTopics(db, await viewerOf(await accountOf(request))) }));

  app.get<{ Params: { topicId: string } }>(`${FORUM}/topics/:topicId`, async (request): Promise<ForumThread> => {
    const viewer = await viewerOf(await accountOf(request));
    return getThread(db, idParam.parse(request.params.topicId), viewer);
  });

  app.post(`${FORUM}/topics`, async (request): Promise<ForumTopic> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'publish', 'new');
    return createTopic(db, me, accountId, createForumTopicRequestSchema.parse(request.body));
  });

  app.delete<{ Params: { topicId: string } }>(`${FORUM}/topics/:topicId`, async (request): Promise<OkResponse> => {
    const accountId = await accountOf(request);
    await requireProfile(db, accountId, 'publish');
    await deleteTopic({ db, media }, await viewerOf(accountId), idParam.parse(request.params.topicId));
    return { ok: true };
  });

  app.post<{ Params: { topicId: string } }>(`${FORUM}/topics/:topicId/messages`, async (request): Promise<ForumMessage> => {
    const me = await requireProfile(db, await accountOf(request), 'publish', 'new');
    return addMessage(db, me, idParam.parse(request.params.topicId), createForumMessageRequestSchema.parse(request.body));
  });

  app.delete<{ Params: { messageId: string } }>(`${FORUM}/messages/:messageId`, async (request): Promise<OkResponse> => {
    const accountId = await accountOf(request);
    await requireProfile(db, accountId, 'publish');
    await deleteMessage(db, await viewerOf(accountId), idParam.parse(request.params.messageId));
    return { ok: true };
  });

  app.put<{ Params: { topicId: string } }>(`${FORUM}/topics/:topicId/best`, async (request): Promise<OkResponse> => {
    const me = await requireProfile(db, await accountOf(request), 'publish');
    const { messageId } = bestMessageRequestSchema.parse(request.body);
    await setBestMessage(db, me, idParam.parse(request.params.topicId), messageId);
    return { ok: true };
  });

  // Лайки темы и сообщения. Снять свой лайк можно и при бане, поставить новый — нельзя
  for (const [method, liked] of [
    ['PUT', true],
    ['DELETE', false],
  ] as const) {
    app.route<{ Params: { topicId: string } }>({
      method,
      url: `${FORUM}/topics/:topicId/like`,
      handler: async (request): Promise<LikeResponse> => {
        const me = await requireProfile(db, await accountOf(request), 'react', liked ? 'new' : undefined);
        return setTopicLike(db, me, idParam.parse(request.params.topicId), liked);
      },
    });
    app.route<{ Params: { messageId: string } }>({
      method,
      url: `${FORUM}/messages/:messageId/like`,
      handler: async (request): Promise<LikeResponse> => {
        const me = await requireProfile(db, await accountOf(request), 'react', liked ? 'new' : undefined);
        return setMessageLike(db, me, idParam.parse(request.params.messageId), liked);
      },
    });
  }
}
