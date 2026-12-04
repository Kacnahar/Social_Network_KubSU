import type { FriendItem } from '@app/shared';
import { t } from '../../i18n';

export type SortMode = 'new' | 'old' | 'az' | 'za';
export const DEFAULT_SORT: SortMode = 'new';

export const SORT_OPTIONS: readonly { value: SortMode; label: string }[] = [
  { value: 'az', get label() { return t('profile.friends.sort.az'); } },
  { value: 'za', get label() { return t('profile.friends.sort.za'); } },
  { value: 'new', get label() { return t('profile.friends.sort.new'); } },
  { value: 'old', get label() { return t('profile.friends.sort.old'); } },
];

type Sortable = Pick<FriendItem, 'displayName' | 'since'>;

// Возвращает новый список, исходный не меняет
export function sortPeople<T extends Sortable>(people: readonly T[], mode: SortMode): T[] {
  const byName = (a: T, b: T) => a.displayName.localeCompare(b.displayName, 'ru');
  const bySince = (a: T, b: T) => Date.parse(a.since) - Date.parse(b.since);
  const list = [...people];
  if (mode === 'az') return list.sort(byName);
  if (mode === 'za') return list.sort((a, b) => byName(b, a));
  if (mode === 'old') return list.sort(bySince);
  return list.sort((a, b) => bySince(b, a));
}
