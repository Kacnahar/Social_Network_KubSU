import { describe, expect, it } from 'vitest';
import { highlightParts } from './chatSearch';

describe('подсветка найденного в сообщении', () => {
  it('находит все вхождения без учёта регистра и сохраняет исходные буквы', () => {
    expect(highlightParts('Экзамен завтра, ЭКЗАМЕН!', 'экзам')).toEqual([
      { text: 'Экзам', match: true },
      { text: 'ен завтра, ', match: false },
      { text: 'ЭКЗАМ', match: true },
      { text: 'ЕН!', match: false },
    ]);
  });

  it('пустой запрос или нет совпадений — текст целиком без подсветки', () => {
    expect(highlightParts('привет', '   ')).toEqual([{ text: 'привет', match: false }]);
    expect(highlightParts('привет', 'пока')).toEqual([{ text: 'привет', match: false }]);
  });

  it('пробелы вокруг запроса не учитываются, совпадения не перекрываются', () => {
    expect(highlightParts('аааа', ' аа ')).toEqual([
      { text: 'аа', match: true },
      { text: 'аа', match: true },
    ]);
  });
});
