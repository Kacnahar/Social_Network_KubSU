// Перевод интерфейса (i18next). Все тексты — в locales/<язык>/<раздел>.json, русский — основной.
// В коде: t('раздел.ключ', { name, count }). Числа и падежи — формы множественного числа i18next
// (ключ_one / _few / _many / _other по правилам языка). Язык выбирается в настройках и на стартовом экране,
// запоминается на устройстве; по умолчанию — русский. Смена языка перерисовывает экраны сразу (см. useLanguage).

import i18next, { type TOptions } from 'i18next';
import { useSyncExternalStore } from 'react';
import { DEFAULT_LANGUAGE, isLanguage, languageInfo, type LanguageCode } from './languages';
import { resources } from './resources';


void i18next.init({
  resources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false },
  returnNull: false,
  initAsync: false,
});

let current: LanguageCode = DEFAULT_LANGUAGE;
const listeners = new Set<() => void>();

function apply(code: LanguageCode) {
  current = code;
  void i18next.changeLanguage(code);
  listeners.forEach((listener) => listener());
}

// Сохранение выбора на устройстве — в storage.ts (там части React Native, которых нет в автотестах).
// Сюда его подключает корень приложения через connectLanguageStorage
type Storage = { save: (code: LanguageCode) => void };
let storage: Storage | null = null;

export function connectLanguageStorage(next: Storage, saved: unknown) {
  storage = next;
  if (isLanguage(saved)) apply(saved);
}

export function setLanguage(code: LanguageCode) {
  apply(code);
  storage?.save(code);
}

export const getLanguage = (): LanguageCode => current;
export const currentLocale = (): string => languageInfo(current).locale;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Подписка на смену языка. Её вызывает useColors() — он есть почти в каждом компоненте, поэтому при смене языка
// перерисовывается весь интерфейс, без перезапуска и без потери открытых экранов
export const useLanguage = (): LanguageCode => useSyncExternalStore(subscribe, () => current, () => current);

// Перевод по ключу. Подстановки — вторым аргументом: t(ключ, { count: 5 }), t(ключ, { name })
export function t(key: string, options?: TOptions): string {
  return i18next.t(key, options as TOptions) as string;
}
