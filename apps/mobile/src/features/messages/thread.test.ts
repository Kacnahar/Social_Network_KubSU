import type { DirectMessage } from '@app/shared';
import { describe, expect, it } from 'vitest';
import { buildThread, listTime, newClientId, previewOf } from './thread';

const NOW = new Date(2026, 11, 1, 15, 0);
const today = (h: number, min: number) => new Date(2026, 11, 1, h, min).toISOString();
const yesterday = (h: number, min: number) => new Date(2026, 10, 30, h, min).toISOString();
const msg = (id: string, mine: boolean, when: string, extra: Partial<DirectMessage> = {}): DirectMessage => ({
  messageId: id,
  conversationId: 'c',
  clientId: null,
  senderProfileId: mine ? 'me' : 'peer',
  mine,
  text: null,
  attachments: [],
  gif: null,
  share: null,
  replyTo: null,
  forwardedFrom: null,
  reactions: [],
  read: false,
  editedAt: null,
  createdAt: when,
  ...extra,
});

describe('переписка', () => {
  it('ставит разделители дней и собирает серии', () => {
    const items = buildThread([msg('3', false, today(10, 2)), msg('1', false, yesterday(9, 0)), msg('2', false, today(10, 0)), msg('4', true, today(10, 3))], NOW);
    expect(items.map((item) => (item.kind === 'day' ? item.label : item.key))).toEqual(['Вчера', '1', 'Сегодня', '2', '3', '4']);
    const msgs = items.filter((item) => item.kind === 'msg');
    expect(msgs.find((item) => item.key === '2')).toMatchObject({ first: true, last: false });
    expect(msgs.find((item) => item.key === '3')).toMatchObject({ first: false, last: true });
    expect(msgs.find((item) => item.key === '4')).toMatchObject({ first: true, last: true });
  });

  it('подпись для вложений и время в списке', () => {
    expect(previewOf(msg('1', false, today(10, 0), { attachments: [{ kind: 'photo', mediaId: 'm', url: '/v1/media/m', width: 1, height: 1 }] }))).toBe('Фото');
    expect(previewOf(msg('1', false, today(10, 0), { gif: { id: 't1', title: 'Ура', url: null, previewUrl: null, width: 1, height: 1 } }))).toBe('GIF');
    expect(previewOf(msg('1', false, today(10, 0), { text: '  Привет ' }))).toBe('Привет');
    expect(listTime(today(9, 5), NOW)).toBe('09:05');
    expect(listTime(yesterday(9, 5), NOW)).toBe('Вчера');
  });

  it('метки отправки разные и подходят серверу', () => {
    const a = newClientId();
    expect(a).not.toBe(newClientId());
    expect(a).toMatch(/^[A-Za-z0-9_-]{6,64}$/);
  });
});
