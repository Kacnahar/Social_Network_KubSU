// Запросы МОДУЛЯ «Форум». Читать может любой вошедший, в том числе гость; отвечать — студент и преподаватель;
// создавать темы — подтверждённый студент, преподаватель и админ. Работают только с открытым профилем;
// ника комнат и personaId здесь не бывает.

import { contentReportRequestSchema } from '@app/shared';
import { hitLimit } from '../../core/limits';
import {
  API_PREFIX,
  FORUM_FILE_MAX_BYTES,
  bestMessageRequestSchema,
  createForumMessageRequestSchema,
  createForumTopicRequestSchema,
  extendForumTopicRequestSchema,
  type ForumMessage,
  type ForumThread,
  type ForumTopic,
  type ForumTopicsResponse,
  type LikeResponse,
  type OkResponse,
  type UploadForumFileResponse,
} from '@app/shared';
import { eq } from 'drizzle-orm';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { findAdmin } from '../../admin/service';
import type { Config } from '../../config';
import { getAccountStanding } from '../../core/account';
import { authenticate } from '../../core/auth/service';
import { ApiError, validationError } from '../../core/errors';
import type { MediaStorage } from '../../core/media/storage';
import { findProfileId, requireProfile } from '../../core/profile/service';
import type { RealtimeBus } from '../../core/realtime/bus';
import type { Db } from '../../db/client';
import { profiles } from '../../db/schema';
import { handleForumSocket, publishForumEvent } from './live';
import {
  addMessage,
  createTopic,
  deleteMessage,
  deleteTopic,
  extendTopic,
  getThread,
  listTopics,
  readForumFile,
  setBestMessage,
  reportMessage,
  reportTopic,
  setMessageLike,
  setTopicLike,
  topicAuthorFor,
  uploadForumFile,
  type Viewer,
} from './service';

const idParam = z.uuid();

export function registerForumRoutes(app: FastifyInstance, { db, config, media, bus }: { db: Db; config: Config; media: MediaStorage; bus: RealtimeBus }): void {
  const FORUM = `${API_PREFIX}/forum`;
  const deps = { db, media };
  const live = { db, bus, log: app.log, config };
  // Срок «2 минуты» для проверки закрытия и удаления — только при разработке
  const allowDevLifetime = config.devTestAccounts;
  const accountOf = async (request: FastifyRequest) => (await authenticate(db, request.headers.authorization)).accountId;
  const viewerOf = async (accountId: string): Promise<Viewer> => ({
    profileId: await findProfileId(db, accountId),
    isAdmin: (await findAdmin(db, config, accountId)) !== null,
  });
  // Создать тему: админ, преподаватель или подтверждённый студент
  const canCreateTopic = async (accountId: string): Promise<boolean> => {
    if ((await findAdmin(db, config, accountId)) !== null) return true;
    const account = await getAccountStanding(db, accountId);
    if (!account || account.role === 'guest') return false;
    if (account.role === 'teacher') return true;
    const [row] = await db.select({ isVerified: profiles.isVerified }).from(profiles).where(eq(profiles.accountId, accountId));
    return row?.isVerified === true;
  };
  // После изменения темы зрители перечитывают её (лучший ответ, продление)
  const topicChanged = async (topicId: string) => {
    const authorId = await topicAuthorFor(db, topicId, { profileId: null, isAdmin: true }).catch(() => null);
    if (authorId) publishForumEvent(live, topicId, authorId, { type: 'topic_changed' });
  };

  app.get(`${FORUM}/topics`, async (request): Promise<ForumTopicsResponse> => {
    const accountId = await accountOf(request);
    return { topics: await listTopics(db, await viewerOf(accountId)), canCreateTopic: await canCreateTopic(accountId) };
  });

  app.get<{ Params: { topicId: string } }>(`${FORUM}/topics/:topicId`, async (request): Promise<ForumThread> => {
    const viewer = await viewerOf(await accountOf(request));
    return getThread(db, idParam.parse(request.params.topicId), viewer);
  });

  app.post(`${FORUM}/topics`, async (request): Promise<ForumTopic> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'publish', 'new');
    if (!(await canCreateTopic(accountId))) throw new ApiError(403, 'forbidden', 'Темы создают подтверждённые студенты и преподаватели', 'forum.createVerifiedOnly');
    hitLimit('forumTopic', accountId);
    return createTopic(db, me, accountId, createForumTopicRequestSchema.parse(request.body), allowDevLifetime);
  });

  app.delete<{ Params: { topicId: string } }>(`${FORUM}/topics/:topicId`, async (request): Promise<OkResponse> => {
    const accountId = await accountOf(request);
    await requireProfile(db, accountId, 'publish');
    const viewer = await viewerOf(accountId);
    const topicId = idParam.parse(request.params.topicId);
    const authorId = await topicAuthorFor(db, topicId, viewer).catch(() => null);
    await deleteTopic(deps, viewer, topicId);
    if (authorId) publishForumEvent(live, topicId, authorId, { type: 'topic_removed' });
    return { ok: true };
  });

  // Продлить таймер темы (автор или админ)
  app.post<{ Params: { topicId: string } }>(`${FORUM}/topics/:topicId/extend`, async (request): Promise<ForumTopic> => {
    const accountId = await accountOf(request);
    await requireProfile(db, accountId, 'publish');
    const topicId = idParam.parse(request.params.topicId);
    const { lifetime } = extendForumTopicRequestSchema.parse(request.body);
    const topic = await extendTopic(db, await viewerOf(accountId), topicId, lifetime, allowDevLifetime);
    await topicChanged(topicId);
    return topic;
  });

  app.post<{ Params: { topicId: string } }>(`${FORUM}/topics/:topicId/messages`, async (request): Promise<ForumMessage> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'publish', 'new');
    const topicId = idParam.parse(request.params.topicId);
    const { message, topicAuthorId } = await addMessage(db, me, accountId, topicId, createForumMessageRequestSchema.parse(request.body));
    publishForumEvent(live, topicId, topicAuthorId, { type: 'message_added', message });
    return message;
  });

  app.delete<{ Params: { messageId: string } }>(`${FORUM}/messages/:messageId`, async (request): Promise<OkResponse> => {
    const accountId = await accountOf(request);
    await requireProfile(db, accountId, 'publish');
    const messageId = idParam.parse(request.params.messageId);
    const topicId = await deleteMessage(deps, await viewerOf(accountId), messageId);
    const authorId = await topicAuthorFor(db, topicId, { profileId: null, isAdmin: true }).catch(() => null);
    if (authorId) publishForumEvent(live, topicId, authorId, { type: 'message_removed', messageId });
    return { ok: true };
  });

  app.put<{ Params: { topicId: string } }>(`${FORUM}/topics/:topicId/best`, async (request): Promise<OkResponse> => {
    const me = await requireProfile(db, await accountOf(request), 'publish');
    const { messageId } = bestMessageRequestSchema.parse(request.body);
    const topicId = idParam.parse(request.params.topicId);
    await setBestMessage(db, me, topicId, messageId);
    await topicChanged(topicId);
    return { ok: true };
  });

  // Файл по скрепке: тело — сами байты (application/octet-stream), настоящий тип — в заголовке x-file-type, имя — в x-file-name.
  // Разборщик таких тел действует только внутри этого блока, а вход проверяется до чтения тела (onRequest)
  void app.register(async (scope) => {
    scope.addContentTypeParser('application/octet-stream', { parseAs: 'buffer', bodyLimit: FORUM_FILE_MAX_BYTES }, (_request, body, done) => done(null, body));
    scope.post(
      `${FORUM}/files`,
      {
        bodyLimit: FORUM_FILE_MAX_BYTES,
        onRequest: async (request) => {
          await requireProfile(db, await accountOf(request), 'publish', 'new');
        },
      },
      async (request): Promise<UploadForumFileResponse> => {
        const header = (name: string) => {
          const value = request.headers[name];
          return Array.isArray(value) ? value[0] : value;
        };
        return uploadForumFile(deps, await accountOf(request), request.body, header('x-file-type'), header('x-file-name'));
      },
    );
  });

  app.get<{ Params: { fileId: string } }>(`${FORUM}/files/:fileId`, async (request, reply) => {
    const file = await readForumFile(deps, await viewerOf(await accountOf(request)), idParam.parse(request.params.fileId));
    return reply
      .header('content-type', file.mime === 'text/plain' ? 'text/plain; charset=utf-8' : file.mime)
      .header('content-disposition', `attachment; filename="file"; filename*=UTF-8''${encodeURIComponent(file.name)}`)
      .header('cache-control', 'private, no-store')
      .header('x-content-type-options', 'nosniff')
      .send(file.data);
  });

  // Жалобы на тему и сообщение: студент и преподаватель (гость только смотрит). Повторная не дублируется
  app.post<{ Params: { topicId: string } }>(`${FORUM}/topics/:topicId/report`, async (request): Promise<OkResponse> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'react');
    const input = contentReportRequestSchema.parse(request.body ?? {});
    hitLimit('report', accountId);
    await reportTopic(db, me, idParam.parse(request.params.topicId), input);
    return { ok: true };
  });

  app.post<{ Params: { messageId: string } }>(`${FORUM}/messages/:messageId/report`, async (request): Promise<OkResponse> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'react');
    const input = contentReportRequestSchema.parse(request.body ?? {});
    hitLimit('report', accountId);
    await reportMessage(db, me, idParam.parse(request.params.messageId), input);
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
        const accountId = await accountOf(request);
        const me = await requireProfile(db, accountId, 'react', liked ? 'new' : undefined);
        hitLimit('like', accountId);
        return setTopicLike(db, me, idParam.parse(request.params.topicId), liked);
      },
    });
    app.route<{ Params: { messageId: string } }>({
      method,
      url: `${FORUM}/messages/:messageId/like`,
      handler: async (request): Promise<LikeResponse> => {
        const accountId = await accountOf(request);
        const me = await requireProfile(db, accountId, 'react', liked ? 'new' : undefined);
        hitLimit('like', accountId);
        return setMessageLike(db, me, idParam.parse(request.params.messageId), liked);
      },
    });
  }

  // Живая тема: только WebSocket, первым сообщением — токен
  void app.register(async (scope) => {
    scope.route<{ Params: { topicId: string } }>({
      method: 'GET',
      url: `${FORUM}/topics/:topicId/live`,
      handler: async (request) => {
        await accountOf(request);
        throw validationError();
      },
      wsHandler: (socket, request) => {
        const topicId = idParam.safeParse(request.params.topicId);
        if (!topicId.success) return socket.close(4404, 'not_found');
        handleForumSocket(live, socket, topicId.data);
      },
    });
  });
}
