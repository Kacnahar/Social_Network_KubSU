import type { EventItem } from '@app/shared';
import * as ExpoLinking from 'expo-linking';
import { Platform, Share } from 'react-native';
import { t } from '../../i18n';
import { copyText } from '../../ui/copyText';
import { eventDay, eventTime } from './eventsView';

// Ссылка на событие: открывает Афишу и окно этого события (в приложении — по схеме приложения, в браузере — адрес сайта).
// Своего адреса в интернете пока нет: в браузере это адрес, с которого открыто приложение
export const eventLink = (eventId: string): string => ExpoLinking.createURL('catalog/events', { queryParams: { eventId } });

export const eventShareText = (event: Pick<EventItem, 'title' | 'startsAt' | 'place'>): string =>
  t('catalog.events.shareMessage', { title: event.title, day: eventDay(event.startsAt), time: eventTime(event.startsAt), place: event.place });

// Запасное копирование в браузере, если доступ к буферу обмена не дали (встроенные браузеры, старый Safari)
function copyByCommand(text: string): boolean {
  const doc = globalThis.document;
  if (!doc?.body) return false;
  const area = doc.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  doc.body.appendChild(area);
  area.select();
  try {
    return doc.execCommand('copy');
  } catch {
    return false;
  } finally {
    doc.body.removeChild(area);
  }
}

// Системное окно «Поделиться» со ссылкой. В браузере без такого окна ссылка копируется ('copied' — показать «Ссылка скопирована»)
export async function shareEventLink(event: Pick<EventItem, 'eventId' | 'title' | 'startsAt' | 'place'>): Promise<'shared' | 'copied' | 'failed'> {
  const url = eventLink(event.eventId);
  const text = eventShareText(event);
  if (Platform.OS === 'web') {
    const nav = globalThis.navigator as (Navigator & { share?: (data: { title?: string; text?: string; url?: string }) => Promise<void> }) | undefined;
    if (nav?.share) {
      try {
        await nav.share({ title: event.title, text, url });
        return 'shared';
      } catch (error) {
        // Человек сам закрыл окно — это не ошибка
        if ((error as { name?: string })?.name === 'AbortError') return 'shared';
      }
    }
    if (await copyText(url)) return 'copied';
    return copyByCommand(url) ? 'copied' : 'failed';
  }
  try {
    // На iPhone ссылка идёт отдельным полем (окно покажет её карточкой), на Android — в тексте
    await Share.share(Platform.OS === 'ios' ? { message: text, url } : { message: `${text}\n${url}` });
    return 'shared';
  } catch {
    return 'failed';
  }
}
