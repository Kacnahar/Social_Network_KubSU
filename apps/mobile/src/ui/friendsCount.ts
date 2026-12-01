import { TEST_FRIENDS } from '../features/friends/testData';
import { plural } from './plural';

// «1 друг», «2 друга», «5 друзей». Подписчиков в приложении нет — только друзья.
export const friendsLabel = (count: number): string => `${count} ${plural(count, 'друг', 'друга', 'друзей')}`;

// TODO backend: настоящее число друзей отдаст сервер (друзей на сервере пока нет).
// Пока у своего профиля — столько же, сколько в тестовом списке на экране «Друзья», у чужого — условное число из идентификатора
export function friendCountOf(profileId: string, isMine: boolean): number {
  if (isMine) return TEST_FRIENDS.length;
  let hash = 0;
  for (const char of profileId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % 48;
}
