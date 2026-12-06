import type { EventItem } from '@app/shared';
import { mediaUrl } from '../../lib/api';
import { testPhoto } from './coverPlaceholder';
import { coverSeed } from './eventsView';

// Адрес обложки: настоящая (внешний адрес или файл с сервера) или, пока её нет, ровная заглушка-картинка, своя у каждого события
export function coverUri(event: Pick<EventItem, 'eventId' | 'coverUrl'>): string {
  const url = event.coverUrl;
  if (url && /^(https?:|data:)/.test(url)) return url;
  return (url ? mediaUrl(url) : null) ?? testPhoto(coverSeed(event.eventId));
}
