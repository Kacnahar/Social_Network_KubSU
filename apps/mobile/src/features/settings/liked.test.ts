import { describe, expect, it } from 'vitest';
import { applyLikedFilter } from './liked';

const now = new Date('2026-11-29T12:00:00.000Z');
const items = [
  { id: 'old', at: '2026-09-01T12:00:00.000Z' },
  { id: 'week', at: '2026-11-26T12:00:00.000Z' },
  { id: 'month', at: '2026-11-10T12:00:00.000Z' },
  { id: 'today', at: '2026-11-29T10:00:00.000Z' },
];
const ids = (filter: Parameters<typeof applyLikedFilter>[2]) => applyLikedFilter(items, (item) => item.at, filter, now).map((item) => item.id);

describe('«Мне нравится»: фильтр', () => {
  it('новые сверху и за всё время', () => {
    expect(ids('new')).toEqual(['today', 'week', 'month', 'old']);
    expect(ids('all')).toEqual(['today', 'week', 'month', 'old']);
  });
  it('старые сверху', () => {
    expect(ids('old')).toEqual(['old', 'month', 'week', 'today']);
  });
  it('за неделю и за месяц', () => {
    expect(ids('week')).toEqual(['today', 'week']);
    expect(ids('month')).toEqual(['today', 'week', 'month']);
  });
});
