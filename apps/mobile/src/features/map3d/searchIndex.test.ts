import { describe, expect, it } from 'vitest';
import { QUICK_PLACES, buildSpots, searchSpots } from './searchIndex';

const spots = buildSpots();

describe('поиск по карте', () => {
  it('быстрые места идут в заданном порядке', () => {
    expect(QUICK_PLACES.slice(0, 4).map((place) => place.title)).toEqual(['Вход', 'Холл', 'Библиотека', 'Лестница']);
    expect(QUICK_PLACES).toHaveLength(16);
  });

  it('«библ» находит библиотеку первой', () => {
    expect(searchSpots('библ', spots)[0]?.title).toBe('Библиотека');
  });

  it('по номеру аудитории находит помещение с этажом', () => {
    const found = searchSpots('219', spots);
    expect(found.length).toBeGreaterThan(0);
    expect(found[0]?.title).toContain('219');
    expect(found[0]?.hint).toMatch(/этаж/);
  });

  it('регистр и «ё» не мешают; пустой запрос ничего не ищет', () => {
    expect(searchSpots('  ХОЛЛ ', spots)[0]?.title.toLowerCase()).toContain('холл');
    expect(searchSpots('', spots)).toEqual([]);
    expect(searchSpots('zzzzzz', spots)).toEqual([]);
  });
});
