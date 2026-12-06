import type { DirectMessage } from '@app/shared';
import { dayLabel } from '../forum/chat';
import { dateFormat } from '../../i18n/format';
import { t } from '../../i18n';

// Сообщение на экране: с сервера или ещё отправляется (оптимистично). failed — не ушло, можно «Повторить»
export type ChatMessage = DirectMessage & { pending?: boolean; failed?: boolean };

// Переписка по времени: разделители дней («Сегодня», «Вчера», «25 ноября») и серии сообщений одного человека
export type ThreadItem = { kind: 'day'; key: string; label: string } | { kind: 'msg'; key: string; message: ChatMessage; first: boolean; last: boolean };

export const SERIES_MINUTES = 5;

const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// Ключ строки — метка отправки, если она есть: так пузырь не «моргает», когда сервер подтвердил сообщение
export const messageKey = (message: Pick<DirectMessage, 'messageId' | 'clientId'>): string => message.clientId ?? message.messageId;

export function buildThread(messages: readonly ChatMessage[], now: Date): ThreadItem[] {
  const sorted = [...messages].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const together = (a: ChatMessage, b: ChatMessage) =>
    a.mine === b.mine && sameDay(new Date(a.createdAt), new Date(b.createdAt)) && Math.abs(new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) <= SERIES_MINUTES * 60_000;
  const items: ThreadItem[] = [];
  sorted.forEach((message, index) => {
    const previous = sorted[index - 1];
    const next = sorted[index + 1];
    const date = new Date(message.createdAt);
    const newDay = previous === undefined || !sameDay(new Date(previous.createdAt), date);
    if (newDay) items.push({ kind: 'day', key: `day-${messageKey(message)}`, label: dayLabel(date, now) });
    items.push({ kind: 'msg', key: messageKey(message), message, first: newDay || previous === undefined || !together(previous, message), last: next === undefined || !together(message, next) });
  });
  return items;
}

// Одна строка для списка чатов и цитаты: текст или подпись вложения
export function previewOf(message: Pick<DirectMessage, 'text' | 'attachments' | 'gif' | 'share'>): string {
  if (message.text?.trim()) return message.text.trim();
  const photos = message.attachments.filter((item) => item.kind === 'photo').length;
  const file = message.attachments.find((item) => item.kind === 'file');
  if (photos > 0) return t('messages.thread.photo');
  if (file && file.kind === 'file') return t('messages.thread.file', { name: file.name });
  if (message.gif) return 'GIF';
  if (message.share?.type === 'post') return t('messages.thread.post');
  if (message.share?.type === 'profile') return t('messages.thread.profile');
  if (message.share?.type === 'event') return t('messages.thread.event', { title: message.share.title ?? '' });
  if (message.share?.type === 'ad') return t('messages.thread.ad', { title: message.share.title ?? '' });
  return '';
}

// Время в списке чатов: сегодня — часы и минуты, вчера — «Вчера», раньше — «25 ноя»
export function listTime(at: string, now: Date): string {
  const date = new Date(at);
  if (sameDay(date, now)) return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  const label = dayLabel(date, now);
  return label === t('common.yesterdayTitle') ? t('common.yesterdayTitle') : dateFormat({ day: 'numeric', month: 'short' }).format(date).replace('.', '');
}

let counter = 0;
// Метка отправки: по ней сервер не создаст сообщение дважды, а экран узнает своё
export const newClientId = (): string => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}${(counter += 1)}`;
