import { describe, expect, it } from 'vitest';
import { badgeFaculty, facultyBadgeFor } from './verification';

describe('плашка факультета', () => {
  it('показывается только подтверждённым с непустым факультетом', () => {
    expect(badgeFaculty({ isVerified: true, faculty: 'ФКТиПМ' })).toBe('ФКТиПМ');
    expect(badgeFaculty({ isVerified: false, faculty: 'ФКТиПМ' })).toBeNull();
    expect(badgeFaculty({ isVerified: true, faculty: '' })).toBeNull();
    expect(badgeFaculty({ isVerified: true, faculty: '  ' })).toBeNull();
    expect(badgeFaculty({ isVerified: true, faculty: null })).toBeNull();
  });
  it('тестовые аккаунты: 1@mail.ru подтверждён, 2@mail.ru нет', () => {
    expect(facultyBadgeFor('Анна Соколова')).toBe('ФКТиПМ');
    expect(facultyBadgeFor('Максим Орлов')).toBeNull();
    expect(facultyBadgeFor(undefined)).toBeNull();
  });
});
