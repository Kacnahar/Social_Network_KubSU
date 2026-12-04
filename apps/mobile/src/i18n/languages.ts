// Языки интерфейса. Названия — на самих языках (так принято в iOS, Android, Telegram).
// ready — перевод готов; остальные в списке серые с подписью «Скоро»

export const LANGUAGES = [
  { code: 'ru', short: 'RU', name: 'Русский', locale: 'ru-RU', ready: true },
  { code: 'hy', short: 'HY', name: 'Հայերեն', locale: 'hy-AM', ready: true },
  { code: 'en', short: 'EN', name: 'English', locale: 'en-GB', ready: true },
  { code: 'es', short: 'ES', name: 'Español', locale: 'es-ES', ready: false },
  { code: 'fr', short: 'FR', name: 'Français', locale: 'fr-FR', ready: false },
  { code: 'de', short: 'DE', name: 'Deutsch', locale: 'de-DE', ready: false },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];
export const DEFAULT_LANGUAGE: LanguageCode = 'ru';
export const isLanguage = (value: unknown): value is LanguageCode => LANGUAGES.some((item) => item.code === value);
export const languageInfo = (code: LanguageCode) => LANGUAGES.find((item) => item.code === code) ?? LANGUAGES[0];
