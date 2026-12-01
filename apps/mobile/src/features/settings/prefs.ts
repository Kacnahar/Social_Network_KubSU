import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

// Небольшие настройки, которые запоминаются только на устройстве (в браузере — localStorage, на телефоне — защищённое хранилище).
// Сервера для них нет. Значение по умолчанию (fallback) должно быть константой на уровне модуля — иначе экран будет перерисовываться бесконечно

const cache = new Map<string, unknown>();
const loaded = new Set<string>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());
const storageKey = (key: string) => `app.pref.${key}`;

function load(key: string) {
  if (loaded.has(key)) return;
  loaded.add(key);
  try {
    if (Platform.OS === 'web') {
      const saved = globalThis.localStorage?.getItem(storageKey(key));
      if (saved !== null && saved !== undefined) cache.set(key, JSON.parse(saved));
    } else {
      void SecureStore.getItemAsync(storageKey(key))
        .then((saved) => {
          if (saved) {
            cache.set(key, JSON.parse(saved));
            emit();
          }
        })
        .catch(() => undefined);
    }
  } catch {
    // Не прочиталось — остаётся значение по умолчанию
  }
}

export function setPref<T>(key: string, value: T) {
  loaded.add(key);
  cache.set(key, value);
  emit();
  try {
    const text = JSON.stringify(value);
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(storageKey(key), text);
    else void SecureStore.setItemAsync(storageKey(key), text).catch(() => undefined);
  } catch {
    // Не запомнилось — не страшно
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function usePref<T>(key: string, fallback: T): [T, (value: T) => void] {
  load(key);
  const value = useSyncExternalStore(
    subscribe,
    () => (cache.has(key) ? (cache.get(key) as T) : fallback),
    () => fallback,
  );
  return [value, (next: T) => setPref(key, next)];
}
