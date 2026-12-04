import { ApiError } from './errors';

// Простой предел «не больше N за минуту» по ключу (обычно аккаунт), в памяти сервера — как у входа и блокировок
export function perMinuteLimit(limit: number): (key: string) => void {
  const windows = new Map<string, { startedAt: number; count: number }>();
  return (key) => {
    const now = Date.now();
    if (windows.size > 10_000) for (const [k, value] of windows) if (now - value.startedAt >= 60_000) windows.delete(k);
    const current = windows.get(key);
    const window = current && now - current.startedAt < 60_000 ? current : { startedAt: now, count: 0 };
    window.count += 1;
    windows.set(key, window);
    if (window.count > limit) throw new ApiError(429, 'too_many_requests', 'Слишком много запросов. Подождите минуту', 'common.tooManyRequests');
  };
}
