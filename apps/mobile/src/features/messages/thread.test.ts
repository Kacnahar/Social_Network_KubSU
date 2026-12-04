import { describe, expect, it } from 'vitest';
import type { Message } from '../../mocks/messages';
import { buildThread, listTime, previewOf } from './thread';

const NOW = new Date(2026, 11, 1, 15, 0);
const today = (h: number, min: number) => new Date(2026, 11, 1, h, min).toISOString();
const yesterday = (h: number, min: number) => new Date(2026, 10, 30, h, min).toISOString();
const msg = (id: string, from: string, when: string, extra: Partial<Message> = {}): Message => ({ id, from, at: when, ...extra });

describe('переписка', () => {
  it('ставит разделители дней и собирает серии', () => {
    const items = buildThread([msg('3', 'a', today(10, 2)), msg('1', 'a', yesterday(9, 0)), msg('2', 'a', today(10, 0)), msg('4', 'b', today(10, 3))], NOW);
    expect(items.map((item) => (item.kind === 'day' ? item.label : item.key))).toEqual(['Вчера', '1', 'Сегодня', '2', '3', '4']);
    const msgs = items.filter((item) => item.kind === 'msg');
    expect(msgs.find((item) => item.key === '2')).toMatchObject({ first: true, last: false });
    expect(msgs.find((item) => item.key === '3')).toMatchObject({ first: false, last: true });
    expect(msgs.find((item) => item.key === '4')).toMatchObject({ first: true, last: true });
  });

  it('подпись для вложений и время в списке', () => {
    expect(previewOf(msg('1', 'a', today(10, 0), { voice: { seconds: 5 } }))).toBe('Голосовое сообщение');
    expect(previewOf(msg('1', 'a', today(10, 0), { photos: 3 }))).toBe('Фото');
    expect(previewOf(msg('1', 'a', today(10, 0), { text: '  Привет ' }))).toBe('Привет');
    expect(listTime(today(9, 5), NOW)).toBe('09:05');
    expect(listTime(yesterday(9, 5), NOW)).toBe('Вчера');
  });
});
