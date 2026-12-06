import { describe, expect, it } from 'vitest';
import { t } from '../../i18n';
import { countdown, filterTopics, hasNew, popularToday, sectionTopics, timerLine, topicPhase, type Reply, type Topic } from './forum';
import { buildChat, dayLabel, participantsLine, timeLabel } from './chat';

const topic = (patch: Partial<Topic>): Topic => ({
  topicId: 'a', category: 'study', title: 'Тема', text: 'Текст', author: 'Анна', authorId: 'u1', authorRole: 'student', photos: [],
  pinned: false, isQuestion: false, bestReplyId: null, likes: 0, replies: 0, createdAt: '2026-11-22T10:00:00.000Z', closesAt: '2026-11-29T10:00:00.000Z', deletesAt: '2026-12-02T10:00:00.000Z', ...patch,
});
const reply = (replyId: string, parentId: string | null, hour: number): Reply => ({
  replyId, topicId: 'a', parentId, author: replyId, authorId: replyId, authorRole: 'student', text: replyId, likes: 0, createdAt: `2026-11-22T${String(10 + hour).padStart(2, '0')}:00:00.000Z`,
});

describe('форум', () => {
  it('фильтрует по категории и ищет по заголовку и тексту', () => {
    const list = [topic({ topicId: '1', title: 'Экзамен' }), topic({ topicId: '2', category: 'dorm', text: 'Вода' })];
    expect(filterTopics(list, 'dorm', '').map((item) => item.topicId)).toEqual(['2']);
    expect(filterTopics(list, null, 'ЭКЗАМЕН').map((item) => item.topicId)).toEqual(['1']);
    expect(filterTopics(list, null, 'вода').map((item) => item.topicId)).toEqual(['2']);
  });

  it('склоняет «ответ» и «тема»', () => {
    expect([0, 1, 2, 5, 11, 12, 21, 24, 111].map((count) => t('catalog.forum.replies', { count }))).toEqual(['0 ответов', '1 ответ', '2 ответа', '5 ответов', '11 ответов', '12 ответов', '21 ответ', '24 ответа', '111 ответов']);
    expect([1, 2, 5, 11, 248].map((count) => t('catalog.forum.topics', { count }))).toEqual(['1 тема', '2 темы', '5 тем', '11 тем', '248 тем']);
  });

  it('в разделе закреплённые сверху, фильтры «Без ответа» и «Решённые» отбирают темы', () => {
    const list = [
      topic({ topicId: 'old', createdAt: '2026-11-01T10:00:00.000Z', replies: 3 }),
      topic({ topicId: 'new', createdAt: '2026-11-20T10:00:00.000Z', replies: 0 }),
      topic({ topicId: 'pin', pinned: true, createdAt: '2026-10-01T10:00:00.000Z', replies: 1 }),
      topic({ topicId: 'done', bestReplyId: 'r', replies: 2, createdAt: '2026-11-10T10:00:00.000Z' }),
    ];
    expect(sectionTopics(list, null, '', 'new').map((i) => i.topicId)).toEqual(['pin', 'new', 'done', 'old']);
    expect(sectionTopics(list, null, '', 'popular').map((i) => i.topicId)).toEqual(['pin', 'old', 'done', 'new']);
    expect(sectionTopics(list, null, '', 'unanswered').map((i) => i.topicId)).toEqual(['new']);
    expect(sectionTopics(list, null, '', 'solved').map((i) => i.topicId)).toEqual(['done']);
  });

  it('«Популярное сегодня» — свежие обсуждаемые темы без закреплённых', () => {
    const now = new Date('2026-11-22T12:00:00.000Z');
    const list = [
      topic({ topicId: 'hot', replies: 5, createdAt: '2026-11-22T08:00:00.000Z' }),
      topic({ topicId: 'cold', replies: 1, createdAt: '2026-11-22T09:00:00.000Z' }),
      topic({ topicId: 'old', replies: 50, createdAt: '2026-11-10T09:00:00.000Z' }),
      topic({ topicId: 'pin', pinned: true, replies: 9, createdAt: '2026-11-22T09:00:00.000Z' }),
    ];
    expect(popularToday(list, now).map((i) => i.topicId)).toEqual(['hot', 'cold']);
  });

  it('точка «есть новое» — только у разделов со свежими темами', () => {
    const now = new Date('2026-11-22T12:00:00.000Z');
    const list = [topic({ category: 'jobs', createdAt: '2026-11-22T09:00:00.000Z' }), topic({ category: 'dorm', createdAt: '2026-11-10T09:00:00.000Z' })];
    expect(hasNew(list, 'jobs', now)).toBe(true);
    expect(hasNew(list, 'dorm', now)).toBe(false);
  });
});

describe('чат темы', () => {
  const now = new Date(2026, 10, 29, 16, 0);
  const at = (day: number, hour: number, minute = 0) => new Date(2026, 10, day, hour, minute).toISOString();
  const msg = (replyId: string, authorId: string, createdAt: string): Reply => ({ replyId, topicId: 'a', parentId: null, author: authorId, authorId, authorRole: 'student', text: replyId, likes: 0, createdAt });

  it('подписывает дни: Сегодня, Вчера, дата', () => {
    expect(dayLabel(new Date(2026, 10, 29, 1), now)).toBe('Сегодня');
    expect(dayLabel(new Date(2026, 10, 28, 23), now)).toBe('Вчера');
    expect(dayLabel(new Date(2026, 10, 25, 12), now)).toBe('25 ноября');
    expect(dayLabel(new Date(2025, 11, 31, 12), now)).toContain('2025');
  });

  it('время — часы и минуты', () => {
    expect(timeLabel(new Date(2026, 10, 29, 9, 5))).toBe('09:05');
  });

  it('складывает сообщения одного человека в серию и ставит разделители дней', () => {
    const items = buildChat([msg('c', 'b', at(29, 10, 20)), msg('a', 'a', at(28, 9, 0)), msg('b', 'a', at(28, 9, 3)), msg('d', 'a', at(28, 9, 30))], now);
    expect(items.map((item) => (item.kind === 'day' ? item.label : item.key))).toEqual(['Вчера', 'a', 'b', 'd', 'Сегодня', 'c']);
    const flags = items.filter((item) => item.kind === 'msg').map((item) => (item.kind === 'msg' ? `${item.key}:${item.first ? 'F' : '-'}${item.last ? 'L' : '-'}` : ''));
    // a и b — одна серия (3 минуты); d через полчаса — уже новая
    expect(flags).toEqual(['a:F-', 'b:-L', 'd:FL', 'c:FL']);
  });

  it('серия не тянется через границу дня', () => {
    const items = buildChat([msg('a', 'a', at(28, 23, 58)), msg('b', 'a', at(29, 0, 1))], now);
    expect(items.filter((item) => item.kind === 'day')).toHaveLength(2);
    expect(items.filter((item) => item.kind === 'msg').every((item) => item.kind === 'msg' && item.first && item.last)).toBe(true);
  });

  it('считает участников и онлайн', () => {
    const t = topic({ authorId: 'x' });
    expect(participantsLine(t, [msg('1', 'a', at(29, 1)), msg('2', 'b', at(29, 2)), msg('3', 'a', at(29, 3))])).toBe('3 участника · 1 онлайн');
    expect(participantsLine(t, [])).toBe('1 участник · 1 онлайн');
  });

  it('таймер темы: открыта, закрыта, удаляется; отсчёт днями, часами и минутами', () => {
    const item = topic({});
    expect(topicPhase(item, new Date('2026-11-28T10:00:00.000Z'))).toBe('open');
    expect(topicPhase(item, new Date('2026-11-30T10:00:00.000Z'))).toBe('closed');
    expect(topicPhase(item, new Date('2026-12-02T10:00:00.000Z'))).toBe('gone');
    expect(countdown('2026-11-29T10:00:00.000Z', new Date('2026-11-27T05:00:00.000Z'))).toBe(t('catalog.forum.timer.dh', { d: 2, h: 5 }));
    expect(countdown('2026-11-29T10:00:00.000Z', new Date('2026-11-29T04:48:00.000Z'))).toBe(t('catalog.forum.timer.hm', { h: 5, m: 12 }));
    expect(countdown('2026-11-29T10:00:00.000Z', new Date('2026-11-29T09:47:00.000Z'))).toBe(t('catalog.forum.timer.m', { m: 13 }));
    expect(countdown('2026-11-29T10:00:00.000Z', new Date('2026-11-29T09:59:30.000Z'))).toBe(t('catalog.forum.timer.lessMinute'));
    expect(timerLine(item, new Date('2026-11-30T10:00:00.000Z'))).toBe(t('catalog.forum.timer.deletesIn', { time: t('catalog.forum.timer.dh', { d: 2, h: 0 }) }));
  });
});
