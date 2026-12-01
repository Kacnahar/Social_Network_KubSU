import type { EventCategory, EventItem } from '@app/shared';

// Как афиша выглядит на экране: подписи категорий, группы по дням («Сегодня», «Завтра», «На неделе», «Позже»), строка «дата · время · место»

export const EVENT_CATEGORY_LABEL: Record<EventCategory, string> = {
  study: 'Учёба',
  sport: 'Спорт',
  culture: 'Культура',
  cinema: 'Кино',
  career: 'Карьера',
  party: 'Вечеринки',
};

// Для фильтра: null — «Все»
export const EVENT_FILTER_OPTIONS: readonly { value: EventCategory | null; label: string }[] = [
  { value: null, label: 'Все' },
  ...(Object.keys(EVENT_CATEGORY_LABEL) as EventCategory[]).map((value) => ({ value, label: EVENT_CATEGORY_LABEL[value] })),
];

export type EventGroupKey = 'today' | 'tomorrow' | 'week' | 'later';
export const EVENT_GROUP_LABEL: Record<EventGroupKey, string> = { today: 'Сегодня', tomorrow: 'Завтра', week: 'На неделе', later: 'Позже' };

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
const DAY = 86_400_000;

// Сегодня — всё, что идёт сегодня и уже началось; Завтра; На неделе — со дня после завтра до конца недели (7 дней от сегодня); дальше — Позже
export function groupKeyOf(startsAt: string, now: Date): EventGroupKey {
  const days = Math.round((startOfDay(new Date(startsAt)) - startOfDay(now)) / DAY);
  if (days <= 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days <= 6) return 'week';
  return 'later';
}

export type EventGroup = { key: EventGroupKey; label: string; events: EventItem[] };

export function groupEvents(events: readonly EventItem[], now: Date): EventGroup[] {
  const order: EventGroupKey[] = ['today', 'tomorrow', 'week', 'later'];
  const sorted = [...events].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return order
    .map((key) => ({ key, label: EVENT_GROUP_LABEL[key], events: sorted.filter((event) => groupKeyOf(event.startsAt, now) === key) }))
    .filter((group) => group.events.length > 0);
}

const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const pad = (value: number) => String(value).padStart(2, '0');

export const eventDay = (iso: string): string => {
  const date = new Date(iso);
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
};
export const eventTime = (iso: string): string => {
  const date = new Date(iso);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

// «28 ноя · 18:00 · Актовый зал»
export const eventLine = (event: Pick<EventItem, 'startsAt' | 'place'>): string => `${eventDay(event.startsAt)} · ${eventTime(event.startsAt)} · ${event.place}`;

// Число для картинки-заглушки из идентификатора: одно и то же событие всегда с одной обложкой
export function coverSeed(eventId: string): number {
  let hash = 0;
  for (const char of eventId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % 12;
}
