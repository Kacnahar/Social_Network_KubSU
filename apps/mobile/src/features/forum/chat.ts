import { plural } from '../../ui/plural';
import { attachmentsPreview } from './attachments';
import type { Reply, Topic } from './forum';

// Логика чата темы: сообщения идут по времени, подряд идущие сообщения одного человека складываются в серию,
// между днями — разделители «Сегодня», «Вчера», «25 ноября»

export type ChatItem =
  | { kind: 'day'; key: string; label: string }
  | { kind: 'msg'; key: string; reply: Reply; first: boolean; last: boolean };

// Сообщения одного человека ближе, чем через столько минут, считаются одной серией
export const GROUP_MINUTES = 5;

const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dayStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const monthFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });
const yearFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

export function dayLabel(date: Date, now: Date): string {
  if (sameDay(date, now)) return 'Сегодня';
  const diffDays = Math.round((dayStart(now) - dayStart(date)) / 86_400_000);
  if (diffDays === 1) return 'Вчера';
  return (date.getFullYear() === now.getFullYear() ? monthFormat : yearFormat).format(date);
}

export function timeLabel(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function buildChat(replies: readonly Reply[], now: Date): ChatItem[] {
  const sorted = [...replies].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const items: ChatItem[] = [];
  let previous: Reply | null = null;
  for (let index = 0; index < sorted.length; index += 1) {
    const reply = sorted[index] as Reply;
    const date = new Date(reply.createdAt);
    const newDay = previous === null || !sameDay(new Date(previous.createdAt), date);
    if (newDay) items.push({ kind: 'day', key: `day-${dayStart(date)}`, label: dayLabel(date, now) });
    const together = (a: Reply, b: Reply) => a.authorId === b.authorId && sameDay(new Date(a.createdAt), new Date(b.createdAt)) && Math.abs(new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) <= GROUP_MINUTES * 60_000;
    const next = sorted[index + 1];
    items.push({
      kind: 'msg',
      key: reply.replyId,
      reply,
      first: newDay || previous === null || !together(previous, reply),
      last: next === undefined || !together(reply, next),
    });
    previous = reply;
  }
  return items;
}

// «12 участников · 3 онлайн»: участники — автор темы и все, кто писал; «онлайн» пока считаем условно (в тестовых данных)
export function participantsLine(topic: Topic, replies: readonly Reply[]): string {
  const people = new Set<string>([topic.authorId, ...replies.map((reply) => reply.authorId)]);
  const total = people.size;
  const online = Math.min(total, Math.max(1, Math.ceil(total / 4)));
  return `${total} ${plural(total, 'участник', 'участника', 'участников')} · ${online} онлайн`;
}

// Короткий текст сообщения для цитаты: сам текст, а если одни вложения — «Фото», «Файл: Конспект.pdf»
export function replyPreview(reply: Reply): string {
  return reply.text.trim() || attachmentsPreview(reply.attachments ?? []);
}
