import { ageOn, formatDate, MIN_AGE, type DateParts } from '../auth/signupForm';
import { t } from '../../i18n';

// Дата рождения в профиле: проверка, возраст и подпись «14 марта 2005 · 20 лет»

export const BIRTH_OLDEST_YEAR = 1940;

// Тихая подсказка, если дата не подходит; null — всё в порядке
export function birthError(birth: DateParts, today: Date): string | null {
  const date = new Date(birth.year, birth.month - 1, birth.day);
  if (date.getTime() > today.getTime()) return t('profile.birth.future');
  if (ageOn(birth, today) < MIN_AGE) return t('profile.birth.tooYoung', { age: MIN_AGE });
  return null;
}

export const ageLabel = (age: number): string => t('profile.birth.age', { count: age });

export const birthLine = (birth: DateParts, today: Date): string => `${formatDate(birth)} · ${ageLabel(ageOn(birth, today))}`;

export { formatDate };
