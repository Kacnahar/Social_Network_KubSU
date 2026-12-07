import type { EventItem } from '@app/shared';
import { describe, expect, it } from 'vitest';
import { EVENT_FILTER_OPTIONS, coverSeed, eventLine, groupEvents, groupKeyOf } from './eventsView';

const now = new Date(2026, 10, 29, 15, 0);
const at = (days: number, hour: number) => new Date(2026, 10, 29 + days, hour, 0).toISOString();
const event = (eventId: string, startsAt: string): EventItem => ({ eventId, title: eventId, category: 'study', coverUrl: null, startsAt, endsAt: null, place: 'Зал', mapPlaceId: null, description: '', organizer: '', attendeeCount: 0, attendees: [], goingByMe: false, myReminder: null });

describe('афиша: группы по дням', () => {
  it('сегодня, завтра, на неделе, позже', () => {
    expect(groupKeyOf(at(0, 9), now)).toBe('today');
    expect(groupKeyOf(at(0, 22), now)).toBe('today');
    expect(groupKeyOf(at(1, 8), now)).toBe('tomorrow');
    expect(groupKeyOf(at(2, 8), now)).toBe('week');
    expect(groupKeyOf(at(6, 20), now)).toBe('week');
    expect(groupKeyOf(at(7, 8), now)).toBe('later');
    expect(groupKeyOf(at(30, 8), now)).toBe('later');
  });

  it('пустые группы не показываются, внутри — по времени', () => {
    const groups = groupEvents([event('b', at(0, 20)), event('c', at(9, 10)), event('a', at(0, 17))], now);
    expect(groups.map((group) => group.label)).toEqual(['Сегодня', 'Позже']);
    expect(groups[0]!.events.map((item) => item.eventId)).toEqual(['a', 'b']);
    expect(groupEvents([], now)).toEqual([]);
  });

  it('строка «дата · время · место» и фильтр «Все» первым', () => {
    expect(eventLine({ startsAt: at(0, 18), place: 'Актовый зал' })).toBe('29 ноя · 18:00 · Актовый зал');
    expect(EVENT_FILTER_OPTIONS[0]).toEqual({ value: null, label: 'Все' });
    expect(EVENT_FILTER_OPTIONS.map((item) => item.label)).toEqual(['Все', 'Учёба', 'Спорт', 'Культура', 'Кино', 'Карьера', 'Вечеринки']);
  });

  it('заглушка обложки зависит от события, но стабильна', () => {
    expect(coverSeed('abc')).toBe(coverSeed('abc'));
    expect(coverSeed('abc')).toBeGreaterThanOrEqual(0);
    expect(coverSeed('abc')).toBeLessThan(12);
  });
});
