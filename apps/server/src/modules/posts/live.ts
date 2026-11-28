// Комментарии «в реальном времени»: кто открыл пост, сразу видит новые и удалённые комментарии.
// Приложение открывает WebSocket на /v1/posts/:postId/comments/live и первым сообщением присылает токен
// (в адресе токену не место: адреса попадают в журналы). Дальше сервер только шлёт события.

import { commentLiveAuthSchema, type Comment, type CommentLiveEvent } from '@app/shared';
import type { FastifyBaseLogger } from 'fastify';
import { z } from 'zod';
import { authenticate } from '../../core/auth/service';
import type { EventBus } from '../../core/events';
import { findProfileId } from '../../core/profile/service';
import type { Db } from '../../db/client';
import { posts } from '../../db/schema';
import { eq } from 'drizzle-orm';

// То немногое, что нам нужно от соединения (типов пакета ws в проекте нет)
export type LiveSocket = {
  send(data: string): void;
  close(code?: number, reason?: string): void;
  on(event: 'close', listener: () => void): unknown;
  on(event: 'message', listener: (raw: unknown) => void): unknown;
};

// Сколько ждём токен после подключения
const AUTH_TIMEOUT_MS = 10_000;

const channelOf = (postId: string) => `post-comments:${postId}`;

// Что ходит между серверами: событие и автор поста (чтобы каждому зрителю посчитать его «могу удалить»)
type Envelope = { event: CommentLiveEvent; postAuthorId: string };
const envelopeSchema = z.object({ event: z.unknown(), postAuthorId: z.string() });

export type LiveDeps = { db: Db; events: EventBus; log: FastifyBaseLogger };

export function publishCommentEvent(deps: Pick<LiveDeps, 'events' | 'log'>, postId: string, postAuthorId: string, event: CommentLiveEvent): void {
  const envelope: Envelope = { event, postAuthorId };
  // Рассылка не должна ломать сам запрос
  deps.events.publish(channelOf(postId), JSON.stringify(envelope)).catch((error: unknown) => deps.log.error(error));
}

// «Могу удалить» зависит от того, кто смотрит: автор комментария или автор поста
function forViewer(comment: Comment, postAuthorId: string, viewerProfileId: string | null): Comment {
  const canDelete = !comment.deleted && viewerProfileId !== null && (comment.author?.profileId === viewerProfileId || postAuthorId === viewerProfileId);
  return { ...comment, canDelete };
}

export function handleCommentsSocket(deps: LiveDeps, socket: LiveSocket, postId: string): void {
  let unsubscribe: (() => Promise<void>) | null = null;
  let closed = false;
  let started = false;
  const send = (event: CommentLiveEvent) => {
    if (!closed) socket.send(JSON.stringify(event));
  };
  const timer = setTimeout(() => socket.close(4401, 'unauthorized'), AUTH_TIMEOUT_MS);

  socket.on('close', () => {
    closed = true;
    clearTimeout(timer);
    void unsubscribe?.().catch((error: unknown) => deps.log.error(error));
  });

  socket.on('message', (raw) => {
    // Нужно только первое сообщение — с токеном; остальное не читаем
    if (started) return;
    started = true;
    void (async () => {
      const { token } = commentLiveAuthSchema.parse(JSON.parse(String(raw)));
      const session = await authenticate(deps.db, `Bearer ${token}`);
      const viewer = await findProfileId(deps.db, session.accountId);
      const [post] = await deps.db.select({ id: posts.id }).from(posts).where(eq(posts.id, postId));
      if (!post) return socket.close(4404, 'not_found');
      clearTimeout(timer);

      const off = await deps.events.subscribe(channelOf(postId), (payload) => {
        try {
          const { event, postAuthorId } = envelopeSchema.parse(JSON.parse(payload)) as Envelope;
          send(event.type === 'comment_added' ? { ...event, comment: forViewer(event.comment, postAuthorId, viewer) } : event);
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
