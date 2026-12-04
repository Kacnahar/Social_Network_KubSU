import { t } from '../i18n';
import { dateFormat } from '../i18n/format';

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

// Разница в календарных днях по местному времени (а не в сутках по 24 часа)
const calendarDaysBetween = (from: Date, to: Date) =>
  Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000);

export function formatPostTime(createdAt: Date, now: Date): string {
  const minutes = Math.floor((now.getTime() - createdAt.getTime()) / 60_000);
  // Часы телефона могут отставать от сервера: «из будущего» тоже считаем «только что»
  if (minutes < 1) return t('common.justNow');
  if (minutes < 60) return t('common.minutesAgo', { count: minutes });
  const days = calendarDaysBetween(createdAt, now);
  if (days === 0) {
    const hours = Math.floor(minutes / 60);
    return t('common.hoursAgo', { count: hours });
  }
  if (days === 1) return t('common.yesterday');
  return dateFormat(createdAt.getFullYear() === now.getFullYear() ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' }).format(createdAt);
}
