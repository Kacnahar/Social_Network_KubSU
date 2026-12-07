import type { EventItem } from '@app/shared';
import { t } from '../../i18n';
import { monthShort } from './months';

// Афиша: общие помощники для списков событий. Тестовых событий больше нет — всё приходит с сервера.

export type EventFilter = 'today' | 'week' | 'all';

export const EVENT_FILTERS: readonly { value: EventFilter; label: string }[] = [
  { value: 'today', get label() { return t('catalog.events.filters.today'); } },
  { value: 'week', get label() { return t('catalog.events.filters.week'); } },
  { value: 'all', get label() { return t('catalog.events.filters.all'); } },
];

// Короткий вид события для строк поиска и старого насыщенного Каталога (данные — с сервера)
export type UniEvent = Pick<EventItem, 'eventId' | 'title' | 'startsAt' | 'place' | 'description'>;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

// События, которые ещё не начались (или идут сегодня), по возрастанию времени
export function upcoming<T extends UniEvent>(events: readonly T[], now: Date): T[] {
  const from = startOfDay(now).getTime();
  return events.filter((event) => new Date(event.startsAt).getTime() >= from).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export function filterEvents<T extends UniEvent>(events: readonly T[], filter: EventFilter, now: Date): T[] {
  const list = upcoming(events, now);
  if (filter === 'all') return list;
  const day = startOfDay(now).getTime();
  const end = day + (filter === 'today' ? 1 : 7) * 86_400_000;
  return list.filter((event) => new Date(event.startsAt).getTime() < end);
}

const pad = (value: number) => String(value).padStart(2, '0');

// «28 ноя, 18:00»
export function formatEventDate(iso: string): string {
  const date = new Date(iso);
  return `${date.getDate()} ${monthShort(date)}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// «28 ноя» — для маленьких карточек
export function formatEventDay(iso: string): string {
  const date = new Date(iso);
  return `${date.getDate()} ${monthShort(date)}`;
}
