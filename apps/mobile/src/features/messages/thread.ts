import { dayLabel } from '../forum/chat';
import type { Message } from '../../mocks/messages';
import { dateFormat } from '../../i18n/format';
import { t } from '../../i18n';

// Переписка по времени: разделители дней («Сегодня», «Вчера», «25 ноября») и серии сообщений одного человека

export type ThreadItem = { kind: 'day'; key: string; label: string } | { kind: 'msg'; key: string; message: Message; first: boolean; last: boolean };

export const SERIES_MINUTES = 5;

const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export function buildThread(messages: readonly Message[], now: Date): ThreadItem[] {
  const sorted = [...messages].sort((a, b) => a.at.localeCompare(b.at));
  const together = (a: Message, b: Message) => a.from === b.from && sameDay(new Date(a.at), new Date(b.at)) && Math.abs(new Date(b.at).getTime() - new Date(a.at).getTime()) <= SERIES_MINUTES * 60_000;
  const items: ThreadItem[] = [];
  sorted.forEach((message, index) => {
    const previous = sorted[index - 1];
    const next = sorted[index + 1];
    const date = new Date(message.at);
    const newDay = previous === undefined || !sameDay(new Date(previous.at), date);
    if (newDay) items.push({ kind: 'day', key: `day-${message.id}`, label: dayLabel(date, now) });
    items.push({ kind: 'msg', key: message.id, message, first: newDay || previous === undefined || !together(previous, message), last: next === undefined || !together(message, next) });
  });
  return items;
}

// Одна строка для списка чатов: текст или подпись вложения
export function previewOf(message: Message): string {
  if (message.text?.trim()) return message.text.trim();
  if (message.voice) return t('messages.thread.voice');
  if (message.photos) return t('messages.thread.photo');
  if (message.gif) return 'GIF';
  if (message.file) return t('messages.thread.file', { name: message.file.name });
  if (message.event) return t('messages.thread.event', { title: message.event.title });
  return '';
}

// Время в списке чатов: сегодня — часы и минуты, вчера — «Вчера», раньше — «25 ноя»
export function listTime(at: string, now: Date): string {
  const date = new Date(at);
  if (sameDay(date, now)) return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  const label = dayLabel(date, now);
  return label === t('common.yesterdayTitle') ? t('common.yesterdayTitle') : dateFormat({ day: 'numeric', month: 'short' }).format(date).replace('.', '');
}
