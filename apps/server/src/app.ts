// Сборка сервера: общая часть (ограничения, ошибки) + ядро соцсети + модули.
// Новый модуль подключается одной строкой в конце buildApp.

import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { setActionLimitsEnabled } from './core/limits';
import type { ErrorCode, ErrorParams, ErrorResponse } from '@app/shared';
import Fastify, { type FastifyInstance } from 'fastify';
import { ZodError } from 'zod';
import { registerAdminRoutes } from './admin/routes';
import type { Config } from './config';
import { ApiError, FILE_TOO_LARGE, FILE_TYPE, INTERNAL, isUploadRoute, PAYLOAD_TOO_LARGE, ROUTE_NOT_FOUND, TOO_MANY_REQUESTS, VALIDATION } from './core/errors';
import type { GifProvider } from './core/gifs/gifsru';
import { registerGifsRoutes } from './core/gifs/routes';
import type { Mailer } from './core/mailer';
import type { MediaStorage } from './core/media/storage';
import type { PushGateway } from './core/push/service';
import { registerCoreRoutes } from './core/routes';
import type { Db } from './db/client';
import { registerEventsRoutes } from './modules/events/routes';
import { registerFeedRoutes } from './modules/feed/routes';
import { registerAdsRoutes } from './modules/ads/routes';
import { registerForumRoutes } from './modules/forum/routes';
import { registerLikesRoutes } from './modules/likes/routes';
import { registerMessagesRoutes } from './modules/messages/routes';
import { provideStoryCards, sendStoryReply } from './modules/messages/service';
import { createMemoryBus, type RealtimeBus } from './core/realtime/bus';
import { registerCommentsLiveRoute, registerPostsRoutes } from './modules/posts/routes';
import { registerRoomsRoutes } from './modules/rooms/routes';
import { registerStoriesRoutes } from './modules/stories/routes';
import { storyCardsFor } from './modules/stories/service';
import type { VoiceGateway } from './modules/rooms/voice/gateway';

export type AppDeps = {
  config: Config;
  db: Db;
  mailer: Mailer;
  // null — напоминания выключены
  push: PushGateway | null;
  // null — сервер звука не настроен, войти в комнату нельзя
  voice: VoiceGateway | null;
  // Где хранятся фото
  media: MediaStorage;
  // Источник GIF (gifs.ru); null — ключ не задан, GIF недоступны
  gifs: GifProvider | null;
  // Рассылка живых событий (личные сообщения): по умолчанию — в памяти процесса, при REDIS_URL — Redis
  bus?: RealtimeBus;
  // Сообщает о каждом зарегистрированном адресе — для автотестов, которые проверяют все адреса сразу
  onRoute?: (route: { method: string; url: string }) => void;
};

const errorBody = (code: ErrorCode, message: string, key?: string, params?: ErrorParams): ErrorResponse => ({
  error: { code, message, key: key ?? `common.${code}`, ...(params ? { params } : {}) },
});

export async function buildApp({ config, db, mailer, push, voice, media, gifs, bus = createMemoryBus(), onRoute }: AppDeps): Promise<FastifyInstance> {
  // В журнал не пишем адрес IP и строку запроса (там может быть личное): только метод и путь
  const app = Fastify({
    logger:
      config.env === 'test'
        ? false
        : { serializers: { req: (request: { method: string; url: string }) => ({ method: request.method, url: request.url.split('?')[0] }) } },
  });

  if (onRoute) {
    app.addHook('onRoute', (route) => {
      for (const method of [route.method].flat()) onRoute({ method, url: route.url });
    });
  }

  await app.register(cors, {
    origin: config.corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  });
  setActionLimitsEnabled(config.actionLimits);
  await app.register(rateLimit, {
    max: config.rateLimitPerMinute,
    timeWindow: '1 minute',
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ApiError) {
      return reply.status(error.statusCode).send(errorBody(error.code, error.message, error.key, error.params));
    }
    if (error instanceof ZodError) {
      // Пароль, не прошедший правила, получает свой ключ; остальное — общий
      const keyOf = (i: object) => (i as { params?: { key?: unknown } }).params?.key;
      const issue = error.issues.find((i) => i.code === 'custom' && typeof keyOf(i) === 'string');
      if (issue) return reply.status(400).send(errorBody('validation_error', issue.message, keyOf(issue) as string));
      return reply.status(400).send(errorBody('validation_error', VALIDATION.message, VALIDATION.key));
    }
    const statusCode = (error as { statusCode?: number }).statusCode;
    if (statusCode === 413) {
      // «Файл слишком большой» — только у загрузки файлов; у обычного запроса (JSON) — свой текст
      if (isUploadRoute(request.url)) return reply.status(413).send(errorBody('media_too_large', FILE_TOO_LARGE.message, FILE_TOO_LARGE.key));
      return reply.status(413).send(errorBody('payload_too_large', PAYLOAD_TOO_LARGE.message, PAYLOAD_TOO_LARGE.key));
    }
    if (statusCode === 415) {
      return reply.status(415).send(errorBody('media_invalid', FILE_TYPE.message, FILE_TYPE.key));
    }
    if (statusCode === 429) {
      return reply.status(429).send(errorBody('too_many_requests', TOO_MANY_REQUESTS.message, TOO_MANY_REQUESTS.key, { minutes: 1 }));
    }
    if (statusCode !== undefined && statusCode >= 400 && statusCode < 500) {
      // Испорченный запрос (неверный JSON и т. п.) — тот же текст, что у любой ошибки проверки
      return reply.status(statusCode).send(errorBody('validation_error', VALIDATION.message, VALIDATION.key));
    }
    app.log.error(error);
    return reply.status(500).send(errorBody('internal_error', INTERNAL.message, INTERNAL.key));
  });

  app.setNotFoundHandler((_request, reply) =>
    reply.status(404).send(errorBody('not_found', ROUTE_NOT_FOUND.message, ROUTE_NOT_FOUND.key)),
  );

  registerCoreRoutes(app, { config, db, mailer, push, media });
  registerGifsRoutes(app, { db, gifs, rateLimitPerMinute: config.gifsRateLimitPerMinute });
  registerRoomsRoutes(app, { db, voice });
  registerPostsRoutes(app, { db, media, bus });
  registerFeedRoutes(app, { db });
  // Ответ на историю уходит в личную переписку: историям доставку даёт модуль сообщений (сами модули друг о друге не знают)
  registerStoriesRoutes(app, { db, media, deliverReply: (reply) => sendStoryReply({ db, media, bus }, reply) });
  registerEventsRoutes(app, { db, config });
  registerAdsRoutes(app, { db, config, media });
  registerLikesRoutes(app, { db });
  // Карточки «ответ на историю» в переписке: что видно смотрящему, решает модуль историй
  provideStoryCards(storyCardsFor);
  registerMessagesRoutes(app, { db, media, bus });
  // Форум после сообщений: там подключается WebSocket, им пользуется и живая тема форума
  registerForumRoutes(app, { db, config, media, bus });
  // WebSocket подключает модуль сообщений (строкой выше), поэтому «живые» комментарии регистрируются после него
  registerCommentsLiveRoute(app, { db, bus });
  registerAdminRoutes(app, { config, db, media, voice });

  return app;
}
