import { dateFormat } from '../../i18n/format';
import { t } from '../../i18n';

const timeOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };
const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'long' };

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

// Разница в календарных днях по местному времени (а не в сутках по 24 часа)
const calendarDaysBetween = (from: Date, to: Date) =>
  Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000);

export function formatSlotStart(startsAt: Date, now: Date): string {
  const time = dateFormat(timeOptions).format(startsAt);
  const days = calendarDaysBetween(now, startsAt);
  if (days === 0) return t('rooms.time.today', { time });
  if (days === 1) return t('rooms.time.tomorrow', { time });
  return t('rooms.time.dateAt', { date: dateFormat(dateOptions).format(startsAt), time });
}

export function formatTimeUntil(startsAt: Date, now: Date): string {
  const minutes = Math.floor((startsAt.getTime() - now.getTime()) / 60_000);
  if (minutes < 1) return t('rooms.time.soon');
  if (minutes < 60) return t('rooms.time.inMinutes', { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t('rooms.time.inHours', { count: hours });
  const days = Math.floor(hours / 24);
  return t('rooms.time.inDays', { count: days });
}

// Сколько осталось до конца комнаты; округляем вверх, чтобы не показывать «0 мин», пока комната ещё идёт
export function formatMinutesLeft(endsAt: Date, now: Date): string {
  const minutes = Math.max(0, Math.ceil((endsAt.getTime() - now.getTime()) / 60_000));
  return t('rooms.time.minutesShort', { minutes });
}
