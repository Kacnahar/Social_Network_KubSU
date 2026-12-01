// TODO: ВСЕ тексты-заглушки, ссылки, почты, версии и тестовые данные Настроек лежат здесь — меняйте их в одном месте.
// Настоящих данных (сеансы, заблокированные, документы и т. д.) пока нет: сервера для них нет.

// ——— Приложение ———
// TODO: название соцсети ещё не выбрано (вопрос F1 в docs/OPEN_QUESTIONS.md)
export const APP_NAME = 'Студенческая соцсеть';
export const APP_SLOGAN = 'Общайся, учись и находи своих';
export const APP_VERSION = '1.0.0';
export const APP_BUILD = '1';
export const APP_ABOUT = [
  'Студенческая соцсеть: лента, каталог объявлений, форум, афиша и анонимные голосовые комнаты — всё в одном приложении.',
  'Мы делаем её вместе со студентами: подсказывайте, чего не хватает, и сообщайте, если что-то работает не так.',
];
// TODO: в строке про вуз пока нейтральное «университета»: название и логотип вуза нельзя использовать до его разрешения (CLAUDE.md)
export const APP_RIGHTS = '© 2026 Студенческая соцсеть';
export const APP_MADE_FOR = 'Сделано для студентов университета';
// TODO: ссылки на магазины приложений и сайт появятся после публикации
export const APP_RATE_URL = 'https://example.com/rate';
export const APP_SHARE_TEXT = 'Я в студенческой соцсети — присоединяйся: https://example.com/app';

export const SOCIALS: readonly { id: string; name: string; handle: string; url: string }[] = [
  { id: 'tg', name: 'Telegram', handle: '@student_social', url: 'https://t.me/example' },
  { id: 'vk', name: 'ВКонтакте', handle: 'vk.com/student_social', url: 'https://vk.com/example' },
  { id: 'max', name: 'MAX', handle: 'Канал студенческой соцсети', url: 'https://example.com/max' },
];

export const WHATS_NEW: readonly { version: string; date: string; items: string[] }[] = [
  { version: '1.0.0', date: '29 ноября 2026', items: ['Первый выпуск: лента, посты, истории и профили', 'Каталог: объявления, форум и афиша', 'Анонимные голосовые комнаты', 'Светлая и тёмная тема'] },
  { version: '0.9.0', date: '15 ноября 2026', items: ['Форум в виде живого чата', 'Фильтры в объявлениях', 'Подсказки адресов'] },
  { version: '0.8.0', date: '1 ноября 2026', items: ['Друзья и заявки', 'Редактирование профиля', 'Улучшена лента'] },
];

// ——— Документы (TODO: заменить настоящими текстами от юриста) ———
export const DOCS: Record<string, { title: string; updated: string; sections: { heading: string; text: string }[] }> = {
  terms: {
    title: 'Пользовательское соглашение',
    updated: 'Редакция от 29 ноября 2026',
    sections: [
      { heading: '1. Общие положения', text: 'Здесь будет текст пользовательского соглашения. Он описывает, на каких условиях вы пользуетесь приложением, и появится после проверки юристом.' },
      { heading: '2. Правила поведения', text: 'Мы просим уважать других участников, не публиковать чужие личные данные и не размещать рекламу без согласования.' },
      { heading: '3. Ответственность', text: 'Подробные условия об ответственности сторон будут добавлены в окончательной версии документа.' },
    ],
  },
  'privacy-policy': {
    title: 'Политика конфиденциальности',
    updated: 'Редакция от 29 ноября 2026',
    sections: [
      { heading: '1. Какие данные мы храним', text: 'Здесь будет описание того, какие данные о вас хранит приложение: профиль, публикации, настройки.' },
      { heading: '2. Как мы их используем', text: 'Данные нужны только для работы приложения. Мы не передаём их третьим лицам без вашего согласия.' },
      { heading: '3. Ваши права', text: 'Вы можете изменить свои данные или удалить аккаунт вместе со всем содержимым в любой момент.' },
    ],
  },
  licenses: {
    title: 'Лицензии открытого ПО',
    updated: 'Список обновляется при каждой сборке',
    sections: [
      { heading: 'React Native', text: 'Лицензия MIT. © Meta Platforms, Inc.' },
      { heading: 'Expo', text: 'Лицензия MIT. © 650 Industries, Inc.' },
      { heading: 'React Native SVG', text: 'Лицензия MIT. © Software Mansion и участники проекта.' },
      { heading: 'Simple Icons', text: 'Лицензия CC0 1.0. Логотипы сервисов в профиле.' },
    ],
  },
};

// ——— Аккаунт ———
// TODO: настоящая почта придёт с сервера (сейчас её нет в ответе «аккаунт»)
export const TEST_EMAIL = 'student@example.com';
// В разработке код подтверждения всегда такой. TODO: настоящий код придёт на почту
export const DEV_CODE = '0000';

// ——— Live Translate ———
export const TRANSLATE_INTRO = 'Live Translate переводит всё приложение (ленту, посты, комментарии, форум, объявления, афишу) на ваш язык. Удобно для иностранных студентов.';
export const TRANSLATE_NOTE = 'Перевод пока не подключён: сейчас сохраняется только ваш выбор.';

export type TranslateLanguage = { code: string; flag: string; native: string; russian: string };
export const TRANSLATE_LANGUAGES: readonly TranslateLanguage[] = [
  { code: 'ru', flag: '🇷🇺', native: 'Русский', russian: 'Русский' },
  { code: 'hy', flag: '🇦🇲', native: 'Հայերեն', russian: 'Армянский' },
  { code: 'en', flag: '🇬🇧', native: 'English', russian: 'Английский' },
  { code: 'es', flag: '🇪🇸', native: 'Español', russian: 'Испанский' },
  { code: 'it', flag: '🇮🇹', native: 'Italiano', russian: 'Итальянский' },
  { code: 'de', flag: '🇩🇪', native: 'Deutsch', russian: 'Немецкий' },
  { code: 'fr', flag: '🇫🇷', native: 'Français', russian: 'Французский' },
  { code: 'ar', flag: '🇸🇦', native: 'العربية', russian: 'Арабский' },
  { code: 'ja', flag: '🇯🇵', native: '日本語', russian: 'Японский' },
  { code: 'zh', flag: '🇨🇳', native: '中文', russian: 'Китайский' },
  { code: 'tr', flag: '🇹🇷', native: 'Türkçe', russian: 'Турецкий' },
  { code: 'pt', flag: '🇵🇹', native: 'Português', russian: 'Португальский' },
  { code: 'ko', flag: '🇰🇷', native: '한국어', russian: 'Корейский' },
  { code: 'hi', flag: '🇮🇳', native: 'हिन्दी', russian: 'Хинди' },
  { code: 'vi', flag: '🇻🇳', native: 'Tiếng Việt', russian: 'Вьетнамский' },
  { code: 'uz', flag: '🇺🇿', native: 'Oʻzbekcha', russian: 'Узбекский' },
  { code: 'kk', flag: '🇰🇿', native: 'Қазақша', russian: 'Казахский' },
  { code: 'az', flag: '🇦🇿', native: 'Azərbaycanca', russian: 'Азербайджанский' },
  { code: 'ka', flag: '🇬🇪', native: 'ქართული', russian: 'Грузинский' },
  { code: 'pl', flag: '🇵🇱', native: 'Polski', russian: 'Польский' },
  { code: 'uk', flag: '🇺🇦', native: 'Українська', russian: 'Украинский' },
];
// Исходный текст примера; переводы на каждый язык лежат в translateSamples.ts
export const TRANSLATE_SAMPLE_ORIGINAL = 'Кто идёт сегодня в библиотеку готовиться к экзамену? Можно сесть вместе.';

// ——— Язык приложения ———
export const UI_LANGUAGES: readonly { code: string; name: string; available: boolean }[] = [
  { code: 'ru', name: 'Русский', available: true },
  { code: 'en', name: 'Английский', available: false },
  { code: 'es', name: 'Испанский', available: false },
  { code: 'it', name: 'Итальянский', available: false },
  { code: 'de', name: 'Немецкий', available: false },
  { code: 'fr', name: 'Французский', available: false },
  { code: 'ar', name: 'Арабский', available: false },
  { code: 'ja', name: 'Японский', available: false },
  { code: 'zh', name: 'Китайский', available: false },
  { code: 'hy', name: 'Армянский', available: false },
];
export const LANGUAGE_SOON_HINT = 'Язык скоро будет доступен';

// ——— Мне нравится ———
export type LikedFilter = 'new' | 'old' | 'week' | 'month' | 'all';
export const LIKED_FILTERS: readonly { value: LikedFilter; label: string }[] = [
  { value: 'new', label: 'Сначала новые' },
  { value: 'old', label: 'Сначала старые' },
  { value: 'week', label: 'За неделю' },
  { value: 'month', label: 'За месяц' },
  { value: 'all', label: 'За всё время' },
];
export const LIKED_TABS = [
  { value: 'posts', label: 'Публикации' },
  { value: 'comments', label: 'Комментарии' },
  { value: 'forums', label: 'Форумы' },
] as const;
export const LIKED_EMPTY = {
  posts: 'Здесь появятся публикации, которые вам понравились',
  comments: 'Здесь появятся комментарии, которые вам понравились',
  forums: 'Здесь появятся темы форума, которые вам понравились',
};

// ——— Уведомления ———
export type WhoChoice = 'all' | 'friends' | 'off';
export const NOTIFY_CHOICES: readonly { value: WhoChoice; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'friends', label: 'От друзей' },
  { value: 'off', label: 'Выкл' },
];
export const NOTIFY_KINDS = [
  { key: 'likes', label: 'Лайки' },
  { key: 'comments', label: 'Комментарии' },
  { key: 'mentions', label: 'Упоминания' },
] as const;

// ——— Конфиденциальность ———
export type AudienceChoice = 'all' | 'friends' | 'nobody';
export const AUDIENCE_CHOICES: readonly { value: AudienceChoice; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'friends', label: 'Друзья' },
  { value: 'nobody', label: 'Никто' },
];
export const PRIVACY_ROWS = [
  { key: 'messages', label: 'Кто может писать мне' },
  { key: 'tags', label: 'Кто может отмечать меня' },
  { key: 'friends', label: 'Кто видит моих друзей' },
  { key: 'activity', label: 'Кто видит статус активности' },
] as const;

// ——— Безопасность ———
export type SessionInfo = { id: string; device: string; city: string; when: string; current?: boolean };
// TODO: настоящие сеансы и историю входов отдаст сервер
export const TEST_SESSIONS: readonly SessionInfo[] = [
  { id: 's1', device: 'Этот браузер', city: 'Краснодар', when: 'Сейчас в сети', current: true },
  { id: 's2', device: 'iPhone 15', city: 'Краснодар', when: 'Вчера, 21:14' },
  { id: 's3', device: 'Samsung Galaxy S23', city: 'Москва', when: '25 ноября, 09:40' },
  { id: 's4', device: 'MacBook Air · Safari', city: 'Краснодар', when: '19 ноября, 18:02' },
];
export const TEST_LOGINS: readonly { id: string; date: string; device: string; city: string }[] = [
  { id: 'l1', date: '29 ноября, 16:20', device: 'Этот браузер', city: 'Краснодар' },
  { id: 'l2', date: '28 ноября, 21:14', device: 'iPhone 15', city: 'Краснодар' },
  { id: 'l3', date: '25 ноября, 09:40', device: 'Samsung Galaxy S23', city: 'Москва' },
  { id: 'l4', date: '19 ноября, 18:02', device: 'MacBook Air · Safari', city: 'Краснодар' },
  { id: 'l5', date: '12 ноября, 12:30', device: 'iPhone 15', city: 'Краснодар' },
];
export const TWO_FACTOR_INTRO = 'Двухфакторная аутентификация добавляет второй шаг при входе: кроме кода на почту потребуется код из приложения-аутентификатора.';
// TODO: настоящий секретный ключ выдаст сервер
export const TWO_FACTOR_KEY = 'KUBS-2F4G-9X7Q-LM3P';

// ——— Заблокированные ———
export type BlockedPerson = { id: string; name: string; nickname: string | null };
// TODO: настоящий список заблокированных отдаст сервер
export const TEST_BLOCKED: readonly BlockedPerson[] = [
  { id: 'b1', name: 'Иван Иванов', nickname: 'ivan.ivanov' },
  { id: 'b2', name: 'Пётр Сидоров', nickname: 'petr.sidorov' },
  { id: 'b3', name: 'Мария Кузнецова', nickname: null },
  { id: 'b4', name: 'Дмитрий Волков', nickname: 'd.volkov' },
];

// ——— Помощь и поддержка ———
// TODO: настоящие адреса поддержки
export const SUPPORT_EMAIL = 'support@example.com';
export const SUPPORT_TELEGRAM = 'https://t.me/example_support';
export const SUPPORT_TELEGRAM_NAME = '@example_support';
export const SUPPORT_REPLY_TIME = 'Обычно отвечаем в течение 24 часов';
export const SUPPORT_SUBJECTS: readonly { value: string; label: string }[] = [
  { value: 'account', label: 'Аккаунт и вход' },
  { value: 'posts', label: 'Публикации и истории' },
  { value: 'forum', label: 'Форум' },
  { value: 'ads', label: 'Объявления' },
  { value: 'voice', label: 'Голосовые комнаты' },
  { value: 'other', label: 'Другое' },
];
export const HELP_TOPICS = [
  { key: 'account', label: 'Аккаунт' },
  { key: 'posts', label: 'Публикации' },
  { key: 'forum', label: 'Форум' },
  { key: 'ads', label: 'Объявления' },
  { key: 'voice', label: 'Войс' },
  { key: 'security', label: 'Безопасность' },
] as const;
export type HelpTopic = (typeof HELP_TOPICS)[number]['key'];
export const FAQ: readonly { id: string; topic: HelpTopic; q: string; a: string }[] = [
  { id: 'q1', topic: 'account', q: 'Как изменить имя и фото в профиле?', a: 'Откройте вкладку «Профиль» и нажмите «Редактировать профиль». Там можно поменять имя, факультет, курс, «о себе» и фото.' },
  { id: 'q2', topic: 'account', q: 'Как сменить электронную почту?', a: 'Настройки → Аккаунт → «Электронная почта» → «Изменить». Мы отправим код подтверждения на новый адрес.' },
  { id: 'q3', topic: 'voice', q: 'Видят ли собеседники в комнате моё имя?', a: 'Нет. В голосовой комнате вы анонимны: собеседники видят только ник комнат, он не связан с вашим профилем.' },
  { id: 'q4', topic: 'ads', q: 'Как разместить объявление?', a: 'Каталог → Объявления → «+». Выберите категорию, заполните форму и нажмите «Опубликовать».' },
  { id: 'q5', topic: 'security', q: 'Как защитить аккаунт?', a: 'Включите двухфакторную аутентификацию в Настройки → Конфиденциальность и безопасность и время от времени проверяйте список активных сеансов.' },
  { id: 'q6', topic: 'forum', q: 'Как отметить лучший ответ в теме?', a: 'Если вы автор вопроса, нажмите и удерживайте нужное сообщение и выберите «Лучший ответ». Тема получит значок «Решено».' },
];
