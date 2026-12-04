import { t } from '../../i18n';

// Короткое название месяца для даты события: «ноя», «мая»
const MONTHS: readonly (() => string)[] = [
  () => t('catalog.months.jan'),
  () => t('catalog.months.feb'),
  () => t('catalog.months.mar'),
  () => t('catalog.months.apr'),
  () => t('catalog.months.may'),
  () => t('catalog.months.jun'),
  () => t('catalog.months.jul'),
  () => t('catalog.months.aug'),
  () => t('catalog.months.sep'),
  () => t('catalog.months.oct'),
  () => t('catalog.months.nov'),
  () => t('catalog.months.dec'),
];

export const monthShort = (date: Date): string => MONTHS[date.getMonth()]?.() ?? '';
