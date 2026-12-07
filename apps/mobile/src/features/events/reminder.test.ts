import { describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n';
import { eventTimeRange } from './eventsView';
import { canRemind, customTimeProblem, reminderLabel, reminderOptions } from './reminder';

const HOUR = 3_600_000;
const now = new Date(2026, 11, 7, 12, 0);
const event = { startsAt: new Date(now.getTime() + 5 * HOUR).toISOString() };

describe('афиша: напоминание', () => {
  setLanguage('ru');

  it('варианты: прошедшие бледные, «Своё» доступно всегда', () => {
    expect(reminderOptions(event, now).map((item) => [item.preset, item.passed])).toEqual([
      ['30m', false],
      ['2h', false],
      ['1d', true],
      ['custom', false],
    ]);
    expect(reminderOptions(event, now)[0]!.label).toBe('За 30 минут');
  });

  it('своё время: в прошлом или позже начала — объясняем, что не так', () => {
    expect(customTimeProblem(event, new Date(now.getTime() - 60_000), now)).toBe('Это время уже прошло');
    expect(customTimeProblem(event, new Date(now.getTime() + 6 * HOUR), now)).toBe('Напоминание должно быть до начала события');
    expect(customTimeProblem(event, new Date(now.getTime() + HOUR), now)).toBeNull();
  });

  it('подпись кнопки и можно ли ещё напомнить', () => {
    expect(reminderLabel(null)).toBe('Напомнить');
    expect(reminderLabel({ preset: '2h', remindAt: event.startsAt })).toBe('Напомню за 2 ч');
    expect(reminderLabel({ preset: 'custom', remindAt: new Date(2026, 11, 7, 18, 30).toISOString() })).toBe('Напомню 7 дек, 18:30');
    expect(canRemind(event, now)).toBe(true);
    expect(canRemind({ startsAt: new Date(now.getTime() - 1).toISOString() }, now)).toBe(false);
  });

  it('время события с концом', () => {
    const start = new Date(2026, 11, 7, 18, 0).toISOString();
    expect(eventTimeRange({ startsAt: start, endsAt: null })).toBe('18:00');
    expect(eventTimeRange({ startsAt: start, endsAt: new Date(2026, 11, 7, 20, 30).toISOString() })).toBe('18:00–20:30');
    expect(eventTimeRange({ startsAt: start, endsAt: new Date(2026, 11, 8, 2, 0).toISOString() })).toBe('18:00 – 8 дек, 02:00');
  });
});
