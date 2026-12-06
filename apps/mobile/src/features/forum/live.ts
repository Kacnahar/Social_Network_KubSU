// Живая тема: пока тема открыта, сервер по WebSocket присылает новые и удалённые сообщения, лучший ответ, продление
// и удаление темы. Токен уходит первым сообщением после подключения, а не в адресе. При обрыве связи подключаемся заново.
import { forumLiveEventSchema, type ForumLiveEvent } from '@app/shared';
import { useEffect, useRef } from 'react';
import { forumLiveUrl } from './api';

const RETRY_MIN_MS = 1000;
const RETRY_MAX_MS = 30_000;
// Сервер закрыл соединение сам: токен не подошёл (4401) или темы нет (4404) — повторять бессмысленно
const FINAL_CLOSE_CODES = [4401, 4404];

// Разбирает сообщение сервера; непонятное — null
export function parseForumEvent(data: unknown): ForumLiveEvent | null {
  if (typeof data !== 'string') return null;
  try {
    const parsed = forumLiveEventSchema.safeParse(JSON.parse(data));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

// onEvent получает и 'ready': после переподключения тему стоит перечитать (могли пропустить события)
export function useForumEvents(topicId: string, token: string, enabled: boolean, onEvent: (event: ForumLiveEvent) => void): void {
  const handler = useRef(onEvent);
  handler.current = onEvent;

  useEffect(() => {
    if (!enabled || typeof WebSocket === 'undefined') return undefined;
    let socket: WebSocket | null = null;
    let stopped = false;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let delay = RETRY_MIN_MS;

    const connect = () => {
      const current = new WebSocket(forumLiveUrl(topicId));
      socket = current;
      current.onopen = () => current.send(JSON.stringify({ token }));
      current.onmessage = (message) => {
        const event = parseForumEvent(message.data);
        if (!event) return;
        if (event.type === 'ready') delay = RETRY_MIN_MS;
        handler.current(event);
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
  }, [topicId, token, enabled]);
}
