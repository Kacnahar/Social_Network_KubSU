import { describe, expect, it } from 'vitest';
import { setLanguage, t } from './index';

describe('перевод', () => {
  it('русский по умолчанию, формы множественного числа', () => {
    setLanguage('ru');
    expect(t('common.cancel')).toBe('Отмена');
    expect([1, 2, 5, 11, 21].map((count) => t('common.minutesAgo', { count }))).toEqual(['1 минуту назад', '2 минуты назад', '5 минут назад', '11 минут назад', '21 минуту назад']);
  });
});
