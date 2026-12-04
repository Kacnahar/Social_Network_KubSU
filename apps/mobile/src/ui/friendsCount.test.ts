import { describe, expect, it } from 'vitest';
import { friendsLabel } from './friendsCount';

describe('друзья в профиле', () => {
  it('правильные окончания', () => {
    expect([0, 1, 2, 4, 5, 11, 12, 21, 22, 25, 111, 128].map(friendsLabel)).toEqual(['0 друзей', '1 друг', '2 друга', '4 друга', '5 друзей', '11 друзей', '12 друзей', '21 друг', '22 друга', '25 друзей', '111 друзей', '128 друзей']);
  });
});
