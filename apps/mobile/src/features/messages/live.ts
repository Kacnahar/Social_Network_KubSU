import { serverEventSchema, TYPING_REPEAT_MS, TYPING_TTL_MS, type LastSeen, type ServerEvent, type TypingKind } from '@app/shared';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { getUnread, socketUrl } from './api';

// Живое соединение личных сообщений: одно на всё приложение, пока человек вошёл (и он не гость).
// Само переподключается; приносит новые сообщения, «прочитано», «печатает…», статус собеседников и счётчик непрочитанных.

type Listener = (event: ServerEvent) => void;

const PING_MS = 25_000;
const MAX_BACKOFF_MS = 30_000;

let socket: WebSocket | null = null;
let token: string | null = null;
let openConversation: string | null = null;
let backoff = 1000;
let pingTimer: ReturnType<typeof setInterval> | null = null;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<Listener>();

// ---------- Маленькие хранилища для экранов ----------

function store<T>(initial: T) {
  let value = initial;
  const subs = new Set<() => void>();
  return {
    get: () => value,
    set: (next: T) => {
      value = next;
      subs.forEach((sub) => sub());
    },
    subscribe: (sub: () => void) => {
      subs.add(sub);
      return () => {
        subs.delete(sub);
      };
    },
  };
}

const unread = store(0);
const typing = store<ReadonlyMap<string, { until: number; kind: TypingKind }>>(new Map());
const presence = store<ReadonlyMap<string, LastSeen>>(new Map());
const connected = store(false);

export const useMessagesUnread = (): number => useSyncExternalStore(unread.subscribe, unread.get, unread.get);
export const useLiveConnected = (): boolean => useSyncExternalStore(connected.subscribe, connected.get, connected.get);

// «Печатает…» или «выбирает GIF…» в этой переписке ('text' | 'gif'; null — ничего) — гаснет само через несколько секунд
export function useTyping(conversationId: string | null): TypingKind | null {
  const map = useSyncExternalStore(typing.subscribe, typing.get, typing.get);
  const entry = conversationId ? map.get(conversationId) : undefined;
  const until = entry?.until ?? 0;
  const [, tick] = useState(0);
  useEffect(() => {
    if (until <= Date.now()) return;
    const timer = setTimeout(() => tick((n) => n + 1), until - Date.now() + 20);
    return () => clearTimeout(timer);
  }, [until]);
  return entry && until > Date.now() ? entry.kind : null;
}

// Свежий статус собеседника из живого соединения; пока его нет — тот, что пришёл с сервера в ответе
export function usePresence(profileId: string | null, fallback: LastSeen | null): LastSeen | null {
  const map = useSyncExternalStore(presence.subscribe, presence.get, presence.get);
  return (profileId ? map.get(profileId) : undefined) ?? fallback;
}

export const refreshUnread = async (): Promise<void> => {
  if (!token) return;
  try {
    unread.set(await getUnread(token));
  } catch {
    // Счётчик — не главное: при следующем событии попробуем снова
  }
};

// Сообщение пришло — «печатает…» у этой переписки сразу гаснет
const clearTyping = (conversationId: string) => {
  if (!typing.get().has(conversationId)) return;
  const next = new Map(typing.get());
  next.delete(conversationId);
  typing.set(next);
};

function handle(event: ServerEvent): void {
  if (event.type === 'unread') void refreshUnread();
  if (event.type === 'typing') {
    // «Перестал» (закрыл выбор GIF) — надпись гаснет сразу
    if (event.stop) clearTyping(event.conversationId);
    else typing.set(new Map(typing.get()).set(event.conversationId, { until: Date.now() + TYPING_TTL_MS, kind: event.kind }));
  }
  if (event.type === 'message' && !event.message.mine) clearTyping(event.message.conversationId);
  if (event.type === 'presence') presence.set(new Map(presence.get()).set(event.profileId, event.lastSeen));
  listeners.forEach((listener) => listener(event));
}

// Подписка экрана на события; возвращает «отписаться»
export function onLiveEvent(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const sendFrame = (frame: object) => {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(frame));
};

// Открыт экран переписки: пока он открыт, push о ней не приходит
export function setOpenConversation(conversationId: string | null): void {
  openConversation = conversationId;
  sendFrame({ type: 'open', conversationId });
}

export function sendTyping(conversationId: string, kind: TypingKind = 'text', stop = false): void {
  sendFrame({ type: 'typing', conversationId, kind, ...(stop ? { stop: true } : {}) });
}

// Пока открыт выбор GIF, собеседник видит «выбирает GIF…»: сигнал повторяется, а при закрытии выбора
// (или уходе с экрана) уходит «перестал». Пропала связь — надпись у собеседника погаснет сама
export function useGifPicking(conversationId: string | null, open: boolean): void {
  useEffect(() => {
    if (!conversationId || !open) return;
    sendTyping(conversationId, 'gif');
    const timer = setInterval(() => sendTyping(conversationId, 'gif'), TYPING_REPEAT_MS);
    return () => {
      clearInterval(timer);
      sendTyping(conversationId, 'gif', true);
    };
  }, [conversationId, open]);
}

function connect(): void {
  if (!token || socket) return;
  const ws = new WebSocket(socketUrl());
  socket = ws;
  ws.onopen = () => {
    ws.send(JSON.stringify({ type: 'auth', token }));
  };
  ws.onmessage = (frame) => {
    let raw: unknown;
    try {
      raw = JSON.parse(String(frame.data));
    } catch {
      return;
    }
    const parsed = serverEventSchema.safeParse(raw);
    if (!parsed.success) return;
    if (parsed.data.type === 'ready') {
      backoff = 1000;
      connected.set(true);
      if (openConversation) sendFrame({ type: 'open', conversationId: openConversation });
      void refreshUnread();
      // Пока соединения не было, могли прийти сообщения — экраны перечитают себя
      listeners.forEach((listener) => listener({ type: 'ready' }));
      return;
    }
    handle(parsed.data);
  };
  ws.onclose = (event) => {
    if (socket === ws) socket = null;
    connected.set(false);
    // 4001 — сеанс закончился, 4003 — роли недоступно: переподключаться бессмысленно
    if (token && event.code === 4001) sessionEndedHandlers.forEach((handler) => handler());
    if (!token || event.code === 4001 || event.code === 4003) return;
    retryTimer = setTimeout(connect, backoff);
    backoff = Math.min(backoff * 2, MAX_BACKOFF_MS);
  };
  ws.onerror = () => ws.close();
}

// Сервер закрыл соединение «нужно войти заново» (сеанс завершили на другом устройстве, сменили пароль) —
// приложение проверяет это обычным запросом и выходит (MessagesLive)
const sessionEndedHandlers = new Set<() => void>();
export function onSessionEnded(handler: () => void): () => void {
  sessionEndedHandlers.add(handler);
  return () => {
    sessionEndedHandlers.delete(handler);
  };
}

export function startMessagesLive(nextToken: string): void {
  if (token === nextToken && socket) return;
  stopMessagesLive();
  token = nextToken;
  void refreshUnread();
  connect();
  pingTimer = setInterval(() => sendFrame({ type: 'ping' }), PING_MS);
}

export function stopMessagesLive(): void {
  token = null;
  if (pingTimer) clearInterval(pingTimer);
  if (retryTimer) clearTimeout(retryTimer);
  pingTimer = null;
  retryTimer = null;
  const current = socket;
  socket = null;
  current?.close();
  connected.set(false);
  unread.set(0);
  typing.set(new Map());
  presence.set(new Map());
}

// Вернулись в приложение после сна — соединение могло оборваться: подключаемся сразу, без ожидания
export function wakeMessagesLive(): void {
  if (!token || socket) return;
  if (retryTimer) clearTimeout(retryTimer);
  backoff = 1000;
  connect();
}
