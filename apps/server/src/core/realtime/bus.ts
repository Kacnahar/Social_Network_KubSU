// Рассылка «живых» событий между частями сервера (WebSocket). Сменяемая прослойка:
// - в разработке и тестах — в памяти процесса (один сервер);
// - при запуске на нескольких серверах — Redis pub/sub: задаётся переменной окружения REDIS_URL.
// Ядро не знает, что за события ходят: канал и текст. Что внутри — решает модуль (сейчас — личные сообщения).

export type BusHandler = (payload: string) => void;

export interface RealtimeBus {
  publish(channel: string, payload: string): Promise<void>;
  // Возвращает «отписаться»
  subscribe(channel: string, handler: BusHandler): () => void;
  // Присутствие: ключ (например, «человек в сети» или «открыта переписка») и участник (одно соединение).
  // Ключ «есть», пока у него есть хотя бы один участник. В Redis участники живут PRESENCE_TTL_MS и продлеваются повтором
  markPresent(key: string, member: string): Promise<void>;
  markAbsent(key: string, member: string): Promise<void>;
  isPresent(key: string): Promise<boolean>;
  close(): Promise<void>;
}

// Соединение подтверждает присутствие чаще, чем истекает ключ в Redis
export const PRESENCE_TTL_MS = 90_000;
export const PRESENCE_REFRESH_MS = 30_000;

export function createMemoryBus(): RealtimeBus {
  const channels = new Map<string, Set<BusHandler>>();
  const presence = new Map<string, Set<string>>();
  return {
    async publish(channel, payload) {
      // Копия: обработчик может отписаться прямо во время рассылки
      for (const handler of [...(channels.get(channel) ?? [])]) handler(payload);
    },
    subscribe(channel, handler) {
      const set = channels.get(channel) ?? new Set();
      set.add(handler);
      channels.set(channel, set);
      return () => {
        set.delete(handler);
        if (set.size === 0) channels.delete(channel);
      };
    },
    async markPresent(key, member) {
      const set = presence.get(key) ?? new Set();
      set.add(member);
      presence.set(key, set);
    },
    async markAbsent(key, member) {
      const set = presence.get(key);
      if (!set) return;
      set.delete(member);
      if (set.size === 0) presence.delete(key);
    },
    async isPresent(key) {
      return (presence.get(key)?.size ?? 0) > 0;
    },
    async close() {
      channels.clear();
      presence.clear();
    },
  };
}

// Redis: одно соединение на публикацию и присутствие, второе — на подписки (так требует Redis)
export async function createRedisBus(url: string, onError: (error: unknown) => void): Promise<RealtimeBus> {
  const { Redis } = await import('ioredis');
  const main = new Redis(url, { lazyConnect: false, maxRetriesPerRequest: 3 });
  const sub = new Redis(url, { lazyConnect: false, maxRetriesPerRequest: null });
  main.on('error', onError);
  sub.on('error', onError);
  const handlers = new Map<string, Set<BusHandler>>();
  sub.on('message', (channel: string, payload: string) => {
    for (const handler of [...(handlers.get(channel) ?? [])]) handler(payload);
  });
  // Участник присутствия хранится в отсортированном множестве с временем, до которого он «жив»
  const ttl = PRESENCE_TTL_MS;
  return {
    async publish(channel, payload) {
      await main.publish(channel, payload);
    },
    subscribe(channel, handler) {
      let set = handlers.get(channel);
      if (!set) {
        set = new Set();
        handlers.set(channel, set);
        void sub.subscribe(channel).catch(onError);
      }
      set.add(handler);
      return () => {
        const current = handlers.get(channel);
        if (!current) return;
        current.delete(handler);
        if (current.size === 0) {
          handlers.delete(channel);
          void sub.unsubscribe(channel).catch(onError);
        }
      };
    },
    async markPresent(key, member) {
      const now = Date.now();
      await main.multi().zadd(`presence:${key}`, now + ttl, member).zremrangebyscore(`presence:${key}`, 0, now).pexpire(`presence:${key}`, ttl).exec();
    },
    async markAbsent(key, member) {
      await main.zrem(`presence:${key}`, member);
    },
    async isPresent(key) {
      return (await main.zcount(`presence:${key}`, Date.now(), '+inf')) > 0;
    },
    async close() {
      await Promise.allSettled([main.quit(), sub.quit()]);
    },
  };
}
