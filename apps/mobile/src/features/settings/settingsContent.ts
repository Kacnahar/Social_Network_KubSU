import { t } from '../../i18n';

// TODO: ВСЕ тексты-заглушки, ссылки, почты, версии и тестовые данные Настроек лежат здесь — меняйте их в одном месте.
// Сами тексты — в i18n/locales/<язык>/settings.json. Настоящих данных (сеансы, заблокированные, документы и т. д.) пока нет: сервера для них нет.
// Подписи здесь — функции и геттеры: перевод берётся в момент показа, а не при запуске приложения.

// ——— Приложение ———
// TODO: название соцсети ещё не выбрано (вопрос F1 в docs/OPEN_QUESTIONS.md)
export const appName = () => t('settings.app.name');
export const appSlogan = () => t('settings.app.slogan');
export const APP_VERSION = '1.0.0';
export const APP_BUILD = '1';
export const appAbout = () => [t('settings.app.about1'), t('settings.app.about2')];
// TODO: в строке про вуз пока нейтральное «университета»: название и логотип вуза нельзя использовать до его разрешения (CLAUDE.md)
export const appRights = () => t('settings.app.rights');
export const appMadeFor = () => t('settings.app.madeFor');
// TODO: ссылки на магазины приложений и сайт появятся после публикации
export const APP_RATE_URL = 'https://example.com/rate';
export const appShareText = () => t('settings.app.shareText');

export const SOCIALS: readonly { id: string; name: string; handle: string; url: string }[] = [
  { id: 'tg', name: 'Telegram', handle: '@student_social', url: 'https://t.me/example' },
  {
    id: 'vk',
    get name() {
      return t('settings.socials.vk');
    },
    handle: 'vk.com/student_social',
    url: 'https://vk.com/example',
  },
  {
    id: 'max',
    name: 'MAX',
    get handle() {
      return t('settings.socials.maxHandle');
    },
    url: 'https://example.com/max',
  },
];

export const WHATS_NEW: readonly { version: string; date: string; items: string[] }[] = [
  {
    version: '1.0.0',
    get date() {
      return t('settings.whatsNew.v100.date');
    },
    get items() {
      return [t('settings.whatsNew.v100.i1'), t('settings.whatsNew.v100.i2'), t('settings.whatsNew.v100.i3'), t('settings.whatsNew.v100.i4')];
    },
  },
  {
    version: '0.9.0',
    get date() {
      return t('settings.whatsNew.v090.date');
    },
    get items() {
      return [t('settings.whatsNew.v090.i1'), t('settings.whatsNew.v090.i2'), t('settings.whatsNew.v090.i3')];
    },
  },
  {
    version: '0.8.0',
    get date() {
      return t('settings.whatsNew.v080.date');
    },
    get items() {
      return [t('settings.whatsNew.v080.i1'), t('settings.whatsNew.v080.i2'), t('settings.whatsNew.v080.i3')];
    },
  },
];

// ——— Документы (TODO: заменить настоящими текстами от юриста) ———
type Doc = { title: string; updated: string; sections: { heading: string; text: string }[] };
export const DOCS: Record<string, Doc> = {
  terms: {
    get title() {
      return t('settings.docs.terms.title');
    },
    get updated() {
      return t('settings.docs.terms.updated');
    },
    get sections() {
      return [
        { heading: t('settings.docs.terms.h1'), text: t('settings.docs.terms.p1') },
        { heading: t('settings.docs.terms.h2'), text: t('settings.docs.terms.p2') },
        { heading: t('settings.docs.terms.h3'), text: t('settings.docs.terms.p3') },
      ];
    },
  },
  'privacy-policy': {
    get title() {
      return t('settings.docs.privacy.title');
    },
    get updated() {
      return t('settings.docs.privacy.updated');
    },
    get sections() {
      return [
        { heading: t('settings.docs.privacy.h1'), text: t('settings.docs.privacy.p1') },
        { heading: t('settings.docs.privacy.h2'), text: t('settings.docs.privacy.p2') },
        { heading: t('settings.docs.privacy.h3'), text: t('settings.docs.privacy.p3') },
      ];
    },
  },
  licenses: {
    get title() {
      return t('settings.docs.licenses.title');
    },
    get updated() {
      return t('settings.docs.licenses.updated');
    },
    get sections() {
      return [
        { heading: 'React Native', text: t('settings.docs.licenses.reactNative') },
        { heading: 'Expo', text: t('settings.docs.licenses.expo') },
        { heading: 'React Native SVG', text: t('settings.docs.licenses.svg') },
        { heading: 'Simple Icons', text: t('settings.docs.licenses.simpleIcons') },
      ];
    },
  },
};

// ——— Live Translate ———
export const translateIntro = () => t('settings.translate.intro');
export const translateNote = () => t('settings.translate.note');

export type TranslateLanguage = { code: string; flag: string; native: string; russian: string };
export const TRANSLATE_LANGUAGES: readonly TranslateLanguage[] = [
  { code: 'ru', flag: '🇷🇺', get native() { return t('settings.translate.languages.ru.native'); }, get russian() { return t('settings.translate.languages.ru.name'); } },
  { code: 'hy', flag: '🇦🇲', get native() { return t('settings.translate.languages.hy.native'); }, get russian() { return t('settings.translate.languages.hy.name'); } },
  { code: 'en', flag: '🇬🇧', get native() { return t('settings.translate.languages.en.native'); }, get russian() { return t('settings.translate.languages.en.name'); } },
  { code: 'es', flag: '🇪🇸', get native() { return t('settings.translate.languages.es.native'); }, get russian() { return t('settings.translate.languages.es.name'); } },
  { code: 'it', flag: '🇮🇹', get native() { return t('settings.translate.languages.it.native'); }, get russian() { return t('settings.translate.languages.it.name'); } },
  { code: 'de', flag: '🇩🇪', get native() { return t('settings.translate.languages.de.native'); }, get russian() { return t('settings.translate.languages.de.name'); } },
  { code: 'fr', flag: '🇫🇷', get native() { return t('settings.translate.languages.fr.native'); }, get russian() { return t('settings.translate.languages.fr.name'); } },
  { code: 'ar', flag: '🇸🇦', get native() { return t('settings.translate.languages.ar.native'); }, get russian() { return t('settings.translate.languages.ar.name'); } },
  { code: 'ja', flag: '🇯🇵', get native() { return t('settings.translate.languages.ja.native'); }, get russian() { return t('settings.translate.languages.ja.name'); } },
  { code: 'zh', flag: '🇨🇳', get native() { return t('settings.translate.languages.zh.native'); }, get russian() { return t('settings.translate.languages.zh.name'); } },
  { code: 'tr', flag: '🇹🇷', get native() { return t('settings.translate.languages.tr.native'); }, get russian() { return t('settings.translate.languages.tr.name'); } },
  { code: 'pt', flag: '🇵🇹', get native() { return t('settings.translate.languages.pt.native'); }, get russian() { return t('settings.translate.languages.pt.name'); } },
  { code: 'ko', flag: '🇰🇷', get native() { return t('settings.translate.languages.ko.native'); }, get russian() { return t('settings.translate.languages.ko.name'); } },
  { code: 'hi', flag: '🇮🇳', get native() { return t('settings.translate.languages.hi.native'); }, get russian() { return t('settings.translate.languages.hi.name'); } },
  { code: 'vi', flag: '🇻🇳', get native() { return t('settings.translate.languages.vi.native'); }, get russian() { return t('settings.translate.languages.vi.name'); } },
  { code: 'uz', flag: '🇺🇿', get native() { return t('settings.translate.languages.uz.native'); }, get russian() { return t('settings.translate.languages.uz.name'); } },
  { code: 'kk', flag: '🇰🇿', get native() { return t('settings.translate.languages.kk.native'); }, get russian() { return t('settings.translate.languages.kk.name'); } },
  { code: 'az', flag: '🇦🇿', get native() { return t('settings.translate.languages.az.native'); }, get russian() { return t('settings.translate.languages.az.name'); } },
  { code: 'ka', flag: '🇬🇪', get native() { return t('settings.translate.languages.ka.native'); }, get russian() { return t('settings.translate.languages.ka.name'); } },
  { code: 'pl', flag: '🇵🇱', get native() { return t('settings.translate.languages.pl.native'); }, get russian() { return t('settings.translate.languages.pl.name'); } },
  { code: 'uk', flag: '🇺🇦', get native() { return t('settings.translate.languages.uk.native'); }, get russian() { return t('settings.translate.languages.uk.name'); } },
];
// Исходный текст примера; переводы на каждый язык лежат в translateSamples.ts
export const translateSampleOriginal = () => t('settings.translate.sample');

// ——— Конфиденциальность ———
export type AudienceChoice = 'all' | 'friends' | 'nobody';
export const AUDIENCE_CHOICES: readonly { value: AudienceChoice; label: string }[] = [
  { value: 'all', get label() { return t('settings.privacy.all'); } },
  { value: 'friends', get label() { return t('settings.privacy.friends'); } },
  { value: 'nobody', get label() { return t('settings.privacy.nobody'); } },
];
// Пока не сделано: строки показываются серыми с подписью «Скоро»
export const privacySoon = () => [t('settings.privacy.soonMessages'), t('settings.privacy.soonTwoFactor'), t('settings.privacy.soonSessions')] as const;

// ——— Помощь и поддержка ———
// TODO: настоящие адреса поддержки
export const SUPPORT_EMAIL = 'support@example.com';
export const SUPPORT_TELEGRAM = 'https://t.me/example_support';
export const SUPPORT_TELEGRAM_NAME = '@example_support';
export const supportReplyTime = () => t('settings.support.replyTime');
export const SUPPORT_SUBJECTS: readonly { value: string; label: string }[] = [
  { value: 'account', get label() { return t('settings.support.subjectAccount'); } },
  { value: 'posts', get label() { return t('settings.support.subjectPosts'); } },
  { value: 'forum', get label() { return t('settings.support.subjectForum'); } },
  { value: 'ads', get label() { return t('settings.support.subjectAds'); } },
  { value: 'voice', get label() { return t('settings.support.subjectVoice'); } },
  { value: 'other', get label() { return t('settings.support.subjectOther'); } },
];
export const HELP_TOPICS = [
  { key: 'account', get label() { return t('settings.help.topicAccount'); } },
  { key: 'posts', get label() { return t('settings.help.topicPosts'); } },
  { key: 'forum', get label() { return t('settings.help.topicForum'); } },
  { key: 'ads', get label() { return t('settings.help.topicAds'); } },
  { key: 'voice', get label() { return t('settings.help.topicVoice'); } },
  { key: 'security', get label() { return t('settings.help.topicSecurity'); } },
] as const;
export type HelpTopic = (typeof HELP_TOPICS)[number]['key'];
export const FAQ: readonly { id: string; topic: HelpTopic; q: string; a: string }[] = [
  { id: 'q1', topic: 'account', get q() { return t('settings.help.q1'); }, get a() { return t('settings.help.a1'); } },
  { id: 'q2', topic: 'account', get q() { return t('settings.help.q2'); }, get a() { return t('settings.help.a2'); } },
  { id: 'q3', topic: 'voice', get q() { return t('settings.help.q3'); }, get a() { return t('settings.help.a3'); } },
  { id: 'q4', topic: 'ads', get q() { return t('settings.help.q4'); }, get a() { return t('settings.help.a4'); } },
  { id: 'q5', topic: 'security', get q() { return t('settings.help.q5'); }, get a() { return t('settings.help.a5'); } },
  { id: 'q6', topic: 'forum', get q() { return t('settings.help.q6'); }, get a() { return t('settings.help.a6'); } },
];
