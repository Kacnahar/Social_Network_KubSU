// Даты и числа по языку интерфейса. Формат везде тот же, что в русском (день, затем месяц), меняются только
// названия месяцев; время — в 24-часовом формате.

import { currentLocale } from './index';

type DateFormatter = Pick<Intl.DateTimeFormat, 'format' | 'formatToParts'>;

const cache = new Map<string, DateFormatter>();

// Не во всех браузерах и телефонах встроенный календарь знает армянский: тогда он молча подставляет русский.
// На этот случай — свои названия месяцев (с числом — в родительном падеже, как «2 դեկտեմբերի»).
const OWN_MONTHS: Record<string, { long: string[]; withDay: string[]; short: string[] }> = {
  // i18n:off
  hy: {
    long: ['հունվար', 'փետրվար', 'մարտ', 'ապրիլ', 'մայիս', 'հունիս', 'հուլիս', 'օգոստոս', 'սեպտեմբեր', 'հոկտեմբեր', 'նոյեմբեր', 'դեկտեմբեր'],
    withDay: ['հունվարի', 'փետրվարի', 'մարտի', 'ապրիլի', 'մայիսի', 'հունիսի', 'հուլիսի', 'օգոստոսի', 'սեպտեմբերի', 'հոկտեմբերի', 'նոյեմբերի', 'դեկտեմբերի'],
    short: ['հնվ', 'փտվ', 'մրտ', 'ապր', 'մյս', 'հնս', 'հլս', 'օգս', 'սեպ', 'հոկ', 'նոյ', 'դեկ'],
  },
  // i18n:on
};

const language = (locale: string) => locale.split('-')[0] ?? locale;

// Формат как в русском, но название месяца — из своей таблицы
function withOwnMonths(months: (typeof OWN_MONTHS)[string], options: Intl.DateTimeFormatOptions, base: Intl.DateTimeFormat): DateFormatter {
  const names = options.month === 'short' ? months.short : options.day !== undefined ? months.withDay : months.long;
  const formatToParts = (date?: Date | number) => {
    const value = date === undefined ? new Date() : new Date(date);
    return base.formatToParts(value).map((part) => (part.type === 'month' ? { ...part, value: names[value.getMonth()] ?? part.value } : part));
  };
  return { formatToParts, format: (date?: Date | number) => formatToParts(date).map((part) => part.value).join('') };
}

export function dateFormat(options: Intl.DateTimeFormatOptions): DateFormatter {
  const locale = currentLocale();
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = cache.get(key);
  if (!format) {
    const full = options.hour !== undefined ? { hourCycle: 'h23' as const, ...options } : options;
    const native = new Intl.DateTimeFormat(locale, full);
    const own = OWN_MONTHS[language(locale)];
    const supported = language(native.resolvedOptions().locale) === language(locale);
    format = own && !supported && options.month !== undefined && options.month !== 'numeric' && options.month !== '2-digit' ? withOwnMonths(own, options, new Intl.DateTimeFormat('ru-RU', full)) : native;
    cache.set(key, format);
  }
  return format;
}

export const formatNumber = (value: number): string => new Intl.NumberFormat(currentLocale()).format(value);
