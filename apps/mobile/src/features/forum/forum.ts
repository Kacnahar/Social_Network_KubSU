import { useSyncExternalStore } from 'react';
import { t } from '../../i18n';
import type { Attachment } from './attachments';

// Форум: темы студентов и сообщения в них. Здесь типы и чистые правила списков; данные с сервера — в store.ts.

export type ForumCategory = 'study' | 'dorm' | 'faculty' | 'questions' | 'jobs' | 'offtopic';

export const FORUM_CATEGORIES: readonly { value: ForumCategory; label: string }[] = [
  { value: 'study', get label() { return t('catalog.forum.categories.study'); } },
  { value: 'dorm', get label() { return t('catalog.forum.categories.dorm'); } },
  { value: 'faculty', get label() { return t('catalog.forum.categories.faculty'); } },
  { value: 'questions', get label() { return t('catalog.forum.categories.questions'); } },
  { value: 'jobs', get label() { return t('catalog.forum.categories.jobs'); } },
  { value: 'offtopic', get label() { return t('catalog.forum.categories.offtopic'); } },
];

export const categoryLabel = (category: ForumCategory): string => FORUM_CATEGORIES.find((item) => item.value === category)?.label ?? '';

export const TOPIC_TITLE_MAX = 100;
export const TOPIC_TEXT_MAX = 1000;
export const TOPIC_PHOTOS_MAX = 4;
export const REPLY_TEXT_MAX = 500;

export type ForumRole = 'student' | 'teacher';

export type Topic = {
  topicId: string;
  category: ForumCategory;
  title: string;
  text: string;
  author: string;
  authorId: string;
  authorRole: ForumRole;
  authorAvatar?: string | null;
  photos: string[];
  pinned: boolean;
  // Вопрос: автор может отметить лучший ответ
  isQuestion: boolean;
  bestReplyId: string | null;
  likes: number;
  likedByMe?: boolean;
  replies: number;
  createdAt: string;
  canDelete?: boolean;
};

export type Reply = {
  replyId: string;
  topicId: string;
  // null — ответ на саму тему; иначе на другой ответ
  parentId: string | null;
  author: string;
  authorId: string;
  authorRole: ForumRole;
  authorAvatar?: string | null;
  text: string;
  // Лайки сообщения — это реакция ❤️
  likes: number;
  likedByMe?: boolean;
  canDelete?: boolean;
  // Фото и файлы сообщения (пока только в памяти приложения)
  attachments?: Attachment[];
  // Сообщение от того, с кем блокировка (текст сервер не присылает)
  fromBlocked?: boolean;
  createdAt: string;
};

// Сообщение из одних вложений уходит на сервер с этим текстом: пустое сервер не принимает
// Это служебный текст для сервера, а не подпись на экране: он всегда один и тот же (русский), иначе после смены языка
// приложение не узнало бы заглушку в старых сообщениях
export const attachmentPlaceholder = (): string => t('catalog.forum.placeholder', { lng: 'ru' });

// ——— Списки и поиск ———

export type TopicSort = 'new' | 'popular' | 'unanswered' | 'solved';

export const TOPIC_SORTS: readonly { value: TopicSort; label: string }[] = [
  { value: 'new', get label() { return t('catalog.forum.sorts.new'); } },
  { value: 'popular', get label() { return t('catalog.forum.sorts.popular'); } },
  { value: 'unanswered', get label() { return t('catalog.forum.sorts.unanswered'); } },
  { value: 'solved', get label() { return t('catalog.forum.sorts.solved'); } },
];

// Поиск по заголовку и тексту (слова в любом порядке, без учёта регистра)
export function searchTopics(list: readonly Topic[], query: string): Topic[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((item) => {
    const text = `${item.title} ${item.text}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

// Старое имя из каталога: категория (null — все) и поиск
export function filterTopics(list: readonly Topic[], category: ForumCategory | null, query: string): Topic[] {
  return searchTopics(category ? list.filter((item) => item.category === category) : list, query);
}

export const isSolved = (item: Topic): boolean => item.bestReplyId !== null;
const time = (item: Topic) => new Date(item.createdAt).getTime();
const heat = (item: Topic) => item.replies * 2 + item.likes;

// Раздел: закреплённые сверху, дальше по выбранному порядку; фильтры «Без ответа» и «Решённые» ещё и отбирают темы
export function sectionTopics(list: readonly Topic[], category: ForumCategory | null, query: string, sort: TopicSort): Topic[] {
  let items = filterTopics(list, category, query);
  if (sort === 'unanswered') items = items.filter((item) => item.replies === 0);
  if (sort === 'solved') items = items.filter(isSolved);
  const by = sort === 'popular' ? (a: Topic, b: Topic) => heat(b) - heat(a) : (a: Topic, b: Topic) => time(b) - time(a);
  return [...items].sort((a, b) => Number(b.pinned) - Number(a.pinned) || by(a, b));
}

// «Популярное сегодня»: самые обсуждаемые темы за последние двое суток
export function popularToday(list: readonly Topic[], now: Date, limit = 4): Topic[] {
  const since = now.getTime() - 48 * 3_600_000;
  return list
    .filter((item) => !item.pinned && time(item) >= since)
    .sort((a, b) => heat(b) - heat(a))
    .slice(0, limit);
}

export const topicCount = (list: readonly Topic[], category: ForumCategory): number => list.filter((item) => item.category === category).length;

// Точка «есть новое»: в разделе есть тема не старше суток, а раздел в этот запуск ещё не открывали
const visited = new Set<ForumCategory>();
export const markVisited = (category: ForumCategory) => visited.add(category);
export function hasNew(list: readonly Topic[], category: ForumCategory, now: Date): boolean {
  if (visited.has(category)) return false;
  const since = now.getTime() - 24 * 3_600_000;
  return list.some((item) => item.category === category && !item.pinned && time(item) >= since);
}

// «Моё» — по номеру профиля
export const isMe = (me: { id?: string }, authorId: string): boolean => me.id !== undefined && authorId === me.id;

export const topicById = (list: readonly Topic[], topicId: string): Topic | undefined => list.find((item) => item.topicId === topicId);

// Реакции на сообщения: ❤️ — это настоящий лайк на сервере (он же попадает в «Мне нравится»),
// остальные значки пока видит только сам человек, они живут в памяти приложения
export const REACTIONS = ['👍', '❤️', '😂', '😮', '🔥'] as const;
export const LIKE_REACTION = '❤️';

let myReactions: ReadonlyMap<string, ReadonlySet<string>> = new Map();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const useMyReactions = () => useSyncExternalStore(subscribe, () => myReactions, () => myReactions);

export type ReactionChip = { emoji: string; count: number; mine: boolean };
export function reactionsOf(reply: Pick<Reply, 'replyId' | 'likes' | 'likedByMe'>, local: ReadonlyMap<string, ReadonlySet<string>>): ReactionChip[] {
  const hearts = reply.likes > 0 ? [{ emoji: LIKE_REACTION, count: reply.likes, mine: Boolean(reply.likedByMe) }] : [];
  return [...hearts, ...[...(local.get(reply.replyId) ?? [])].map((emoji) => ({ emoji, count: 1, mine: true }))];
}

export function toggleReaction(replyId: string, emoji: string) {
  const mine = new Set(myReactions.get(replyId));
  if (!mine.delete(emoji)) mine.add(emoji);
  myReactions = new Map(myReactions).set(replyId, mine);
  listeners.forEach((listener) => listener());
}
