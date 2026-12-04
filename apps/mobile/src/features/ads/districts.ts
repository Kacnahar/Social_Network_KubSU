// Районы Краснодара и окрестностей для объявлений. Названия районов не переводятся (решение управляющего), поэтому они лежат отдельно от остальных вариантов выбора.
import type { DistrictChoice } from './rent';
import { t } from '../../i18n';

export const DISTRICTS: readonly { value: DistrictChoice; label: string }[] = [
  { value: 'west', label: 'Западный' },
  { value: 'center', label: 'Центральный' },
  { value: 'prikuban', label: 'Прикубанский' },
  { value: 'karasun', label: 'Карасунский' },
  { value: 'adygea', label: 'Новая Адыгея' },
  { value: 'berezovsky', label: 'Берёзовский сельский округ' },
  { value: 'elizavetinsky', label: 'Елизаветинский сельский округ' },
  { value: 'kalininsky', label: 'Калининский сельский округ' },
  { value: 'pashkovsky', label: 'Пашковский сельский округ' },
  { value: 'starokorsunsky', label: 'Старокорсунский сельский округ' },
  { value: 'dinskoy', label: 'Динской район' },
  // Выбрали — в объявлении район не показываем
  { value: 'skip', get label() { return t('ads.common.skip'); } },
];
