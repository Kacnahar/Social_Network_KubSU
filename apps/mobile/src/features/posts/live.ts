// Комментарии в реальном времени: пока открыт пост, сервер по WebSocket присылает новые и удалённые комментарии.
// Токен уходит первым сообщением после подключения, а не в адресе. При обрыве связи подключаемся заново.
import { API_PREFIX, commentLiveEventSchema, type CommentLiveEvent } from '@app/shared';
import { useEffect, useRef } from 'react';
import { API_URL } from '../../lib/api';

const RETRY_MIN_MS = 1000;
const RETRY_MAX_MS = 30_000;
// Сервер закрыл соединение сам: токен не подошёл (4401) или поста нет (4404) — повторять бессмысленно
const FINAL_CLOSE_CODES = [4401, 4404];

export const commentsLiveUrl = (postId: string, baseUrl: string = API_URL): string =>
  `${baseUrl.replace(/^http/, 'ws')}${API_PREFIX}/posts/${encodeURIComponent(postId)}/comments/live`;

// Разбирает сообщение сервера; непонятное — null
export function parseLiveEvent(data: unknown): CommentLiveEvent | null {
  if (typeof data !== 'string') return null;
  try {
    const parsed = commentLiveEventSchema.safeParse(JSON.parse(data));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function useCommentEvents(postId: string, token: string, onEvent: (event: CommentLiveEvent) => void): void {
  const handler = useRef(onEvent);
  handler.current = onEvent;

  useEffect(() => {
    if (typeof WebSocket === 'undefined') return undefined;
    let socket: WebSocket | null = null;
    let stopped = false;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let delay = RETRY_MIN_MS;

    const connect = () => {
      const current = new WebSocket(commentsLiveUrl(postId));
      socket = current;
      current.onopen = () => current.send(JSON.stringify({ token }));
      current.onmessage = (message) => {
        const event = parseLiveEvent(message.data);
        if (!event) return;
        if (event.type === 'ready') delay = RETRY_MIN_MS;
        else handler.current(event);
      };
      current.onerror = () => current.close();
      current.onclose = (event) => {
        if (stopped || FINAL_CLOSE_CODES.includes(event.code)) return;
        retry = setTimeout(connect, delay);
        delay = Math.min(delay * 2, RETRY_MAX_MS);
      };
    };
    connect();

    return () => {
      stopped = true;
      clearTimeout(retry);
      socket?.close();
    };
  }, [postId, token]);
}
