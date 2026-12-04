import { t } from '../../i18n';

// Тексты примера «Как это выглядит» в Live Translate — по одному на каждый язык (ключ — код языка из TRANSLATE_LANGUAGES).
// Это перевод фразы translateSampleOriginal() из settingsContent.ts. Сами тексты лежат в i18n/locales/<язык>/settings.json.
export const TRANSLATE_SAMPLES: Record<string, () => string> = {
  ru: () => t('settings.translate.samples.ru'),
  hy: () => t('settings.translate.samples.hy'),
  en: () => t('settings.translate.samples.en'),
  es: () => t('settings.translate.samples.es'),
  it: () => t('settings.translate.samples.it'),
  de: () => t('settings.translate.samples.de'),
  fr: () => t('settings.translate.samples.fr'),
  ar: () => t('settings.translate.samples.ar'),
  ja: () => t('settings.translate.samples.ja'),
  zh: () => t('settings.translate.samples.zh'),
  tr: () => t('settings.translate.samples.tr'),
  pt: () => t('settings.translate.samples.pt'),
  ko: () => t('settings.translate.samples.ko'),
  hi: () => t('settings.translate.samples.hi'),
  vi: () => t('settings.translate.samples.vi'),
  uz: () => t('settings.translate.samples.uz'),
  kk: () => t('settings.translate.samples.kk'),
  az: () => t('settings.translate.samples.az'),
  ka: () => t('settings.translate.samples.ka'),
  pl: () => t('settings.translate.samples.pl'),
  uk: () => t('settings.translate.samples.uk'),
};
