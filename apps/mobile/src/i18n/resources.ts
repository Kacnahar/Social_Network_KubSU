// Все переводы. Каждый раздел — отдельный файл locales/<язык>/<раздел>.json; ключ в коде — «раздел.ключ».
// Новый язык: папка locales/<код> с теми же файлами и строка здесь.

import ruCommon from './locales/ru/common.json';
import ruSettings from './locales/ru/settings.json';
import ruAds from './locales/ru/ads.json';
import ruProfile from './locales/ru/profile.json';
import ruRooms from './locales/ru/rooms.json';
import ruStories from './locales/ru/stories.json';
import ruCatalog from './locales/ru/catalog.json';
import ruFeed from './locales/ru/feed.json';
import ruAuth from './locales/ru/auth.json';
import ruAdmin from './locales/ru/admin.json';
import ruUi from './locales/ru/ui.json';
import ruErrors from './locales/ru/errors.json';
import ruMessages from './locales/ru/messages.json';
import enCommon from './locales/en/common.json';
import enSettings from './locales/en/settings.json';
import enAds from './locales/en/ads.json';
import enProfile from './locales/en/profile.json';
import enRooms from './locales/en/rooms.json';
import enStories from './locales/en/stories.json';
import enCatalog from './locales/en/catalog.json';
import enFeed from './locales/en/feed.json';
import enAuth from './locales/en/auth.json';
import enAdmin from './locales/en/admin.json';
import enUi from './locales/en/ui.json';
import enErrors from './locales/en/errors.json';
import enMessages from './locales/en/messages.json';
import hyCommon from './locales/hy/common.json';
import hySettings from './locales/hy/settings.json';
import hyAds from './locales/hy/ads.json';
import hyProfile from './locales/hy/profile.json';
import hyRooms from './locales/hy/rooms.json';
import hyStories from './locales/hy/stories.json';
import hyCatalog from './locales/hy/catalog.json';
import hyFeed from './locales/hy/feed.json';
import hyAuth from './locales/hy/auth.json';
import hyAdmin from './locales/hy/admin.json';
import hyUi from './locales/hy/ui.json';
import hyErrors from './locales/hy/errors.json';
import hyMessages from './locales/hy/messages.json';

export const resources = {
  ru: { translation: { common: ruCommon, settings: ruSettings, ads: ruAds, profile: ruProfile, rooms: ruRooms, stories: ruStories, catalog: ruCatalog, feed: ruFeed, auth: ruAuth, admin: ruAdmin, ui: ruUi, errors: ruErrors, messages: ruMessages } },
  en: { translation: { common: enCommon, settings: enSettings, ads: enAds, profile: enProfile, rooms: enRooms, stories: enStories, catalog: enCatalog, feed: enFeed, auth: enAuth, admin: enAdmin, ui: enUi, errors: enErrors, messages: enMessages } },
  hy: { translation: { common: hyCommon, settings: hySettings, ads: hyAds, profile: hyProfile, rooms: hyRooms, stories: hyStories, catalog: hyCatalog, feed: hyFeed, auth: hyAuth, admin: hyAdmin, ui: hyUi, errors: hyErrors, messages: hyMessages } },
} as const;
