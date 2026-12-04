import { describe, expect, it } from 'vitest';
import { lastSeenLabel } from './lastSeen';

describe('статус «в сети»', () => {
  const now = new Date('2027-03-01T12:00:00Z');
  it('пишет понятно и не выдаёт скрытое время', () => {
    expect(lastSeenLabel({ state: 'online', at: null }, now)).toBe('в сети');
    expect(lastSeenLabel({ state: 'recently', at: null }, now)).toBe('был(а) недавно');
    expect(lastSeenLabel({ state: 'at', at: '2027-03-01T11:50:00Z' }, now)).toBe('был(а) 10 минут назад');
  });
});
