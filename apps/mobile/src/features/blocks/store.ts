import { useSyncExternalStore } from 'react';

// Кого я заблокировал в этом запуске: контент этих людей пропадает сразу, не дожидаясь перезагрузки списков
let blocked: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();

const emit = (next: ReadonlySet<string>) => {
  blocked = next;
  listeners.forEach((listener) => listener());
};

export const markBlocked = (profileId: string) => {
  if (!blocked.has(profileId)) emit(new Set(blocked).add(profileId));
};

export const markUnblocked = (profileId: string) => {
  if (!blocked.has(profileId)) return;
  const next = new Set(blocked);
  next.delete(profileId);
  emit(next);
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useBlockedIds = (): ReadonlySet<string> => useSyncExternalStore(subscribe, () => blocked, () => blocked);
