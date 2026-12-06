import { describe, expect, it } from 'vitest';
import { checkNickname, nicknameKey } from './nickname';

describe('checkNickname', () => {
  it.each(['Кот', 'night_owl', 'Ёжик2026', 'a'.repeat(20), 'Тихий лис', 'анна-мария'])('принимает «%s»', (nickname) => {
    expect(checkNickname(nickname)).toBeNull();
  });

  it('отклоняет слишком короткий и слишком длинный', () => {
    expect(checkNickname('ab')).toBe('too_short');
    expect(checkNickname('a'.repeat(21))).toBe('too_long');
  });

  it('отклоняет знаки, эмодзи и лишние пробелы и дефисы', () => {
    expect(checkNickname('-кот')).toBe('bad_characters');
    expect(checkNickname('кот-')).toBe('bad_characters');
    expect(checkNickname('кот - кот')).toBe('bad_characters');
    expect(checkNickname('кот--кот')).toBe('bad_characters');
    expect(checkNickname('nick!')).toBe('bad_characters');
    expect(checkNickname('кот🐱')).toBe('bad_characters');
  });

  it('отклоняет служебные имена в любом регистре', () => {
    expect(checkNickname('Admin')).toBe('reserved');
    expect(checkNickname('МОДЕРАТОР')).toBe('reserved');
    expect(checkNickname('  Admin ')).toBe('reserved');
    expect(checkNickname('ad min')).toBe('reserved');
    expect(checkNickname('мо-дера-тор')).toBe('reserved');
  });

  it('обрезает пробелы по краям', () => {
    expect(checkNickname('  Кот  ')).toBeNull();
  });
});

describe('nicknameKey', () => {
  it('не различает регистр и букву ё', () => {
    expect(nicknameKey('Ёжик')).toBe(nicknameKey('ежик'));
  });

  it('считает одинаковыми ники с разным числом пробелов', () => {
    expect(nicknameKey('Тихий лис')).toBe(nicknameKey('тихий  лис'));
    expect(nicknameKey('Тихий лис')).toBe(nicknameKey(' ТИХИЙ   ЛИС '));
  });
});
