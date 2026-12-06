// Тема форума «в реальном времени»: кто открыл тему, сразу видит новые и удалённые сообщения, лучший ответ и продление.
// Приложение открывает WebSocket на /v1/forum/topics/:topicId/live и первым сообщением присылает токен
// (в адресе токену не место: адреса попадают в журналы). Дальше сервер только шлёт события.
// Подключиться может любой вошедший, кто видит тему, в том числе гость — читать форум ему можно.
// Между копиями сервера события ходят через общую прослойку (core/realtime/bus.ts).

import { forumLiveAuthSchema, type ForumLiveEvent, type ForumMessage } from '@app/shared';
import type { FastifyBaseLogger } from 'fastify';
import { z } from 'zod';
import { findAdmin } from '../../admin/service';
import type { Config } from '../../config';
import { authenticate } from '../../core/auth/service';
import { blockSidesOf } from '../../core/blocks/service';
import { findProfileId } from '../../core/profile/service';
import type { RealtimeBus } from '../../core/realtime/bus';
import type { Db } from '../../db/client';
import { topicAuthorFor } from './service';

// То немногое, что нам нужно от соединения
export type LiveSocket = {
  send(data: string): void;
  close(code?: number, reason?: string): void;
  on(event: 'close', listener: () => void): unknown;
  on(event: 'message', listener: (raw: unknown) => void): unknown;
};

const AUTH_TIMEOUT_MS = 10_000;
// Сеанс перепроверяется раз в столько: вышли на другом устройстве — соединение закрывается
const SESSION_CHECK_MS = 60_000;

const channelOf = (topicId: string) => `forum-topic:${topicId}`;

// Что ходит между серверами: событие и автор темы (чтобы каждому зрителю посчитать его «могу удалить»)
type Envelope = { event: ForumLiveEvent; topicAuthorId: string };
const envelopeSchema = z.object({ event: z.unknown(), topicAuthorId: z.string() });

export type ForumLiveDeps = { db: Db; bus: RealtimeBus; log: FastifyBaseLogger; config: Config };

export function publishForumEvent(deps: Pick<ForumLiveDeps, 'bus' | 'log'>, topicId: string, topicAuthorId: string, event: ForumLiveEvent): void {
  const envelope: Envelope = { event, topicAuthorId };
  // Рассылка не должна ломать сам запрос
  deps.bus.publish(channelOf(topicId), JSON.stringify(envelope)).catch((error: unknown) => deps.log.error(error));
}

// Сообщение «глазами» зрителя: свои лайки (в событии — от имени автора), «могу удалить»,
// а сообщение того, кого зритель заблокировал, приходит без текста и вложений — «скрыто»
function forViewer(message: ForumMessage, topicAuthorId: string, viewer: { profileId: string | null; isAdmin: boolean }, blockedByMe: boolean): ForumMessage {
  const canDelete = viewer.isAdmin || (viewer.profileId !== null && (message.author.profileId === viewer.profileId || topicAuthorId === viewer.profileId));
  if (blockedByMe) return { ...message, text: '', attachments: [], likeCount: 0, likedByMe: false, canDelete, fromBlocked: true };
  return { ...message, likedByMe: false, canDelete };
}

export function handleForumSocket(deps: ForumLiveDeps, socket: LiveSocket, topicId: string): void {
  let unsubscribe: (() => void) | null = null;
  let closed = false;
  let started = false;
  let sessionTimer: ReturnType<typeof setInterval> | undefined;
  const send = (event: ForumLiveEvent) => {
    if (!closed) socket.send(JSON.stringify(event));
  };
  const timer = setTimeout(() => socket.close(4401, 'unauthorized'), AUTH_TIMEOUT_MS);

  socket.on('close', () => {
    closed = true;
    clearTimeout(timer);
    clearInterval(sessionTimer);
    unsubscribe?.();
  });

  socket.on('message', (raw) => {
    // Нужно только первое сообщение — с токеном; остальное не читаем
    if (started) return;
    started = true;
    void (async () => {
      const { token } = forumLiveAuthSchema.parse(JSON.parse(String(raw)));
      const session = await authenticate(deps.db, `Bearer ${token}`);
      const viewer = { profileId: await findProfileId(deps.db, session.accountId), isAdmin: (await findAdmin(deps.db, deps.config, session.accountId)) !== null };
      // Тема должна быть видна зрителю (не удалена, нет блокировки с автором) — иначе «такой нет»
      const visible = await topicAuthorFor(deps.db, topicId, viewer).then(
        () => true,
        () => false,
      );
      if (!visible) return socket.close(4404, 'not_found');
      // Блокировки — на момент подключения (при переподключении перечитываются)
      const sides = await blockSidesOf(deps.db, viewer.profileId);
      clearTimeout(timer);
      sessionTimer = setInterval(() => {
        void authenticate(deps.db, `Bearer ${token}`).catch(() => socket.close(4401, 'unauthorized'));
      }, SESSION_CHECK_MS);

      const off = deps.bus.subscribe(channelOf(topicId), (payload) => {
        try {
          const { event, topicAuthorId } = envelopeSchema.parse(JSON.parse(payload)) as Envelope;
          if (event.type === 'message_added') {
            const authorId = event.message.author.profileId;
            // Сообщения того, кто заблокировал зрителя, для зрителя не существуют
            if (sides.againstMe.has(authorId)) return;
            send({ type: 'message_added', message: forViewer(event.message, topicAuthorId, viewer, sides.byMe.has(authorId)) });
          } else send(event);
          if (event.type === 'topic_removed') socket.close(4404, 'not_found');
        } catch (error) {
          deps.log.error(error);
        }
      });
      if (closed) return void off();
      unsubscribe = off;
      send({ type: 'ready' });
    })().catch(() => socket.close(4401, 'unauthorized'));
  });
}
