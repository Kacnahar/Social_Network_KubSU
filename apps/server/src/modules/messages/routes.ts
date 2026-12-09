// Запросы МОДУЛЯ «Личные сообщения». Всё — только студенту и преподавателю (право message); гость получает отказ.
// Работают только с открытым профилем; ника комнат и personaId здесь не бывает. Тексты сообщений в журнал не пишутся.

import {
  API_PREFIX,
  MESSAGE_FILE_MAX_BYTES,
  deleteMessageRequestSchema,
  editMessageRequestSchema,
  messageMediaKindSchema,
  messageSearchQuerySchema,
  muteConversationRequestSchema,
  openConversationRequestSchema,
  reactMessageRequestSchema,
  readConversationRequestSchema,
  sendMessageRequestSchema,
  type Conversation,
  type ConversationsPage,
  type DirectMessage,
  type MessageMediaPage,
  type MessageSearchResponse,
  type MessagesPage,
  type MessagesUnread,
  type OkResponse,
  type UploadMessageFileResponse,
} from '@app/shared';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { authenticate } from '../../core/auth/service';
import { hitLimit } from '../../core/limits';
import type { MediaStorage } from '../../core/media/storage';
import { requireProfile } from '../../core/profile/service';
import type { RealtimeBus } from '../../core/realtime/bus';
import type { Db } from '../../db/client';
import { registerMessagesSocket } from './realtime';
import {
  clearHistory,
  deleteMessage,
  editMessage,
  getConversation,
  listConversations,
  listMedia,
  listMessages,
  markRead,
  openConversation,
  reactToMessage,
  readMessageFile,
  searchMessages,
  sendMessage,
  setMuted,
  unreadTotal,
  uploadMessageFile,
  type MessagesDeps,
} from './service';

const idParam = z.uuid();

type Deps = { db: Db; media: MediaStorage; bus: RealtimeBus };

export function registerMessagesRoutes(app: FastifyInstance, { db, media, bus }: Deps): void {
  const BASE = `${API_PREFIX}/messages`;
  const deps: MessagesDeps = { db, media, bus, onError: (error) => app.log.error({ err: error instanceof Error ? error.message : 'error' }, 'messages: фоновая ошибка') };
  const accountOf = async (request: FastifyRequest) => (await authenticate(db, request.headers.authorization)).accountId;
  const me = async (request: FastifyRequest) => (await requireProfile(db, await accountOf(request), 'message')).profileId;

  app.get<{ Querystring: { before?: string } }>(`${BASE}/conversations`, async (request): Promise<ConversationsPage> =>
    listConversations(deps, await me(request), request.query.before),
  );

  app.get(`${BASE}/unread`, async (request): Promise<MessagesUnread> => ({ count: await unreadTotal(db, await me(request)) }));

  // Открыть (или создать) переписку с человеком
  app.post(`${BASE}/conversations`, async (request): Promise<Conversation> => {
    const profileId = await me(request);
    return openConversation(deps, profileId, openConversationRequestSchema.parse(request.body).profileId);
  });

  app.get<{ Params: { conversationId: string } }>(`${BASE}/conversations/:conversationId`, async (request): Promise<Conversation> =>
    getConversation(deps, await me(request), idParam.parse(request.params.conversationId)),
  );

  app.get<{ Params: { conversationId: string }; Querystring: { before?: string; until?: string } }>(`${BASE}/conversations/:conversationId/messages`, async (request): Promise<MessagesPage> => {
    const accountId = await accountOf(request);
    const profileId = (await requireProfile(db, accountId, 'message')).profileId;
    const conversationId = idParam.parse(request.params.conversationId);
    const until = request.query.until === undefined ? undefined : idParam.parse(request.query.until);
    // Догрузка «до сообщения» (переход к найденному в поиске) отдаёт много сразу — тот же лимит, что у поиска
    if (until !== undefined) hitLimit('chatSearch', accountId);
    return listMessages(db, profileId, conversationId, request.query.before, until);
  },
  );

  // Поиск по тексту сообщений переписки: только участнику, без учёта регистра, по части слова
  app.get<{ Params: { conversationId: string }; Querystring: { q?: string } }>(`${BASE}/conversations/:conversationId/search`, async (request): Promise<MessageSearchResponse> => {
    const accountId = await accountOf(request);
    const profileId = (await requireProfile(db, accountId, 'message')).profileId;
    const conversationId = idParam.parse(request.params.conversationId);
    const { q } = messageSearchQuerySchema.parse(request.query);
    hitLimit('chatSearch', accountId);
    return searchMessages(db, profileId, conversationId, q);
  });

  app.post<{ Params: { conversationId: string } }>(`${BASE}/conversations/:conversationId/messages`, async (request): Promise<DirectMessage> => {
    const accountId = await accountOf(request);
    const profile = await requireProfile(db, accountId, 'message', 'new');
    return sendMessage(deps, profile, accountId, idParam.parse(request.params.conversationId), sendMessageRequestSchema.parse(request.body));
  });

  app.post<{ Params: { conversationId: string } }>(`${BASE}/conversations/:conversationId/read`, async (request): Promise<OkResponse> => {
    await markRead(deps, await me(request), idParam.parse(request.params.conversationId), readConversationRequestSchema.parse(request.body).messageId);
    return { ok: true };
  });

  app.put<{ Params: { conversationId: string } }>(`${BASE}/conversations/:conversationId/mute`, async (request): Promise<OkResponse> => {
    await setMuted(deps, await me(request), idParam.parse(request.params.conversationId), muteConversationRequestSchema.parse(request.body).muted);
    return { ok: true };
  });

  // «Очистить историю» и «Удалить чат» — у себя
  app.post<{ Params: { conversationId: string } }>(`${BASE}/conversations/:conversationId/clear`, async (request): Promise<OkResponse> => {
    await clearHistory(deps, await me(request), idParam.parse(request.params.conversationId));
    return { ok: true };
  });

  app.get<{ Params: { conversationId: string }; Querystring: { kind?: string; before?: string } }>(`${BASE}/conversations/:conversationId/media`, async (request): Promise<MessageMediaPage> =>
    listMedia(db, await me(request), idParam.parse(request.params.conversationId), messageMediaKindSchema.parse(request.query.kind), request.query.before),
  );

  app.put<{ Params: { messageId: string } }>(`${BASE}/messages/:messageId`, async (request): Promise<DirectMessage> => {
    const accountId = await accountOf(request);
    const profile = await requireProfile(db, accountId, 'message', 'new');
    return editMessage(deps, profile.profileId, idParam.parse(request.params.messageId), editMessageRequestSchema.parse(request.body).text);
  });

  app.delete<{ Params: { messageId: string } }>(`${BASE}/messages/:messageId`, async (request): Promise<OkResponse> => {
    await deleteMessage(deps, await me(request), idParam.parse(request.params.messageId), deleteMessageRequestSchema.parse(request.body ?? {}).forAll);
    return { ok: true };
  });

  app.put<{ Params: { messageId: string } }>(`${BASE}/messages/:messageId/reaction`, async (request): Promise<DirectMessage> => {
    const accountId = await accountOf(request);
    const profile = await requireProfile(db, accountId, 'message', 'new');
    return reactToMessage(deps, profile.profileId, idParam.parse(request.params.messageId), reactMessageRequestSchema.parse(request.body));
  });

  // Файл: тело — сами байты (application/octet-stream), настоящий тип — в заголовке x-file-type, имя — в x-file-name.
  // Разборщик таких тел действует только внутри этого блока (на других адресах 20 МБ не принимаются),
  // а вход проверяется до чтения тела (onRequest) — без входа 20 МБ в память не попадут
  void app.register(async (scope) => {
    scope.addContentTypeParser('application/octet-stream', { parseAs: 'buffer', bodyLimit: MESSAGE_FILE_MAX_BYTES }, (_request, body, done) => done(null, body));
    scope.post(
      `${BASE}/files`,
      {
        bodyLimit: MESSAGE_FILE_MAX_BYTES,
        onRequest: async (request) => {
          await requireProfile(db, await accountOf(request), 'message', 'new');
        },
      },
      async (request): Promise<UploadMessageFileResponse> => {
        const accountId = await accountOf(request);
        const header = (name: string) => {
          const value = request.headers[name];
          return Array.isArray(value) ? value[0] : value;
        };
        return uploadMessageFile({ db, media }, accountId, request.body, header('x-file-type'), header('x-file-name'));
      },
    );
  });

  app.get<{ Params: { fileId: string } }>(`${BASE}/files/:fileId`, async (request, reply) => {
    const file = await readMessageFile({ db, media }, await me(request), idParam.parse(request.params.fileId));
    return reply
      .header('content-type', file.mime === 'text/plain' ? 'text/plain; charset=utf-8' : file.mime)
      .header('content-disposition', `attachment; filename="file"; filename*=UTF-8''${encodeURIComponent(file.name)}`)
      .header('cache-control', 'private, no-store')
      .header('x-content-type-options', 'nosniff')
      .send(file.data);
  });

  registerMessagesSocket(app, { db, bus });
}
