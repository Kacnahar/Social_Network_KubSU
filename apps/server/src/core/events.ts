// Рассылка событий «в реальном времени» между запросами и открытыми соединениями (WebSocket).
// Без Redis события живут в памяти одного сервера. С Redis (REDIS_URL) их получают все серверы:
// один принял комментарий — остальные тут же узнали и передали своим подключённым.

import { Redis } from 'ioredis';

export interface EventBus {
  publish(channel: string, payload: string): Promise<void>;
  // Возвращает функцию «отписаться»
  subscribe(channel: string, listener: (payload: string) => void): Promise<() => Promise<void>>;
  close(): Promise<void>;
}

type Listener = (payload: string) => void;

// Слушатели по каналам; сообщает, когда у канала появился первый слушатель и ушёл последний
function createRegistry(onFirst: (channel: string) => Promise<void>, onLast: (channel: string) => Promise<void>) {
  const channels = new Map<string, Set<Listener>>();
  return {
    deliver(channel: string, payload: string): void {
      for (const listener of [...(channels.get(channel) ?? [])]) listener(payload);
    },
    async add(channel: string, listener: Listener): Promise<() => Promise<void>> {
      let listeners = channels.get(channel);
      if (!listeners) {
        listeners = new Set();
        channels.set(channel, listeners);
        await onFirst(channel);
      }
      listeners.add(listener);
      return async () => {
        const current = channels.get(channel);
        if (!current?.delete(listener) || current.size > 0) return;
        channels.delete(channel);
        await onLast(channel);
      };
    },
  };
}

export function createMemoryBus(): EventBus {
  const registry = createRegistry(
    async () => undefined,
    async () => undefined,
  );
  return {
    publish: async (channel, payload) => registry.deliver(channel, payload),
    subscribe: (channel, listener) => registry.add(channel, listener),
    close: async () => undefined,
  };
}

// Redis pub/sub. Подписке нужно своё соединение: в режиме подписки Redis других команд не принимает
export function createRedisBus(url: string, onError: (error: unknown) => void): EventBus {
  const publisher = new Redis(url);
  const subscriber = new Redis(url);
  publisher.on('error', onError);
  subscriber.on('error', onError);
  const registry = createRegistry(
    async (channel) => {
      await subscriber.subscribe(channel);
    },
    async (channel) => {
      await subscriber.unsubscribe(channel);
    },
  );
  subscriber.on('message', (channel: string, payload: string) => registry.deliver(channel, payload));
  return {
    publish: async (channel, payload) => {
      await publisher.publish(channel, payload);
    },
    subscribe: (channel, listener) => registry.add(channel, listener),
    close: async () => {
      publisher.disconnect();
      subscriber.disconnect();
    },
  };
}
