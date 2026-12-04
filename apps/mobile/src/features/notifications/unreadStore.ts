import { useSyncExternalStore } from 'react';

// Число непрочитанных уведомлений для значка в шапке ленты. Живёт в памяти: наполняют его запросы и экран списка
let count = 0;
const listeners = new Set<() => void>();

export function setUnreadCount(next: number) {
  const value = Math.max(0, Math.floor(next));
  if (value === count) return;
  count = value;
  listeners.forEach((listener) => listener());
}

export const adjustUnreadCount = (delta: number) => setUnreadCount(count + delta);

export function useUnreadCount(): number {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => count,
    () => 0,
  );
}
