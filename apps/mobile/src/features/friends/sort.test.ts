import { describe, expect, it } from 'vitest';
import { sortPeople } from './sort';

const person = (displayName: string, since: string) => ({ displayName, since });
const PEOPLE = [person('Борис', '2026-11-02T10:00:00.000Z'), person('Анна', '2026-11-03T10:00:00.000Z'), person('Яна', '2026-11-01T10:00:00.000Z')];
const names = (mode: Parameters<typeof sortPeople>[1]) => sortPeople(PEOPLE, mode).map((item) => item.displayName);

describe('сортировка друзей', () => {
  it('по имени А–Я и Я–А', () => {
    expect(names('az')).toEqual(['Анна', 'Борис', 'Яна']);
    expect(names('za')).toEqual(['Яна', 'Борис', 'Анна']);
  });
  it('новые и старые — противоположные порядки, исходный список не меняется', () => {
    expect(names('new')).toEqual(['Анна', 'Борис', 'Яна']);
    expect(names('old')).toEqual(['Яна', 'Борис', 'Анна']);
    expect(PEOPLE[0]?.displayName).toBe('Борис');
  });
});
