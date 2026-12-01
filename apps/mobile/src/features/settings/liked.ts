import type { LikedFilter } from './settingsContent';

// «Мне нравится»: фильтр по времени и порядок. Для «За неделю» и «За месяц» берём только свежее; «Сначала старые» — по возрастанию
const DAY = 86_400_000;

export function applyLikedFilter<T>(items: readonly T[], dateOf: (item: T) => string, filter: LikedFilter, now: Date): T[] {
  const time = (item: T) => new Date(dateOf(item)).getTime();
  const limit = filter === 'week' ? 7 * DAY : filter === 'month' ? 30 * DAY : null;
  const kept = limit === null ? [...items] : items.filter((item) => now.getTime() - time(item) <= limit);
  return kept.sort((a, b) => (filter === 'old' ? time(a) - time(b) : time(b) - time(a)));
}
