import type { LikedItem } from '@app/shared';
import { describe, expect, it } from 'vitest';
import { likedContext, likedHref } from './links';

const item = (patch: Partial<LikedItem>): LikedItem => ({
  type: 'post', id: 'x', text: 't', author: { profileId: 'p', displayName: 'Анна', avatarUrl: null, role: 'student' }, previewUrl: null,
  likedAt: '2026-12-02T10:00:00.000Z', postId: null, topicId: null, contextTitle: null, ...patch,
});

describe('«Мне нравится»: переходы', () => {
  it('каждый вид ведёт на своё место', () => {
    expect(likedHref(item({ postId: 'p1' }))).toEqual({ pathname: '/posts/[postId]', params: { postId: 'p1' } });
    expect(likedHref(item({ type: 'comment', id: 'c1', postId: 'p1' }))).toEqual({ pathname: '/posts/[postId]', params: { postId: 'p1', commentId: 'c1' } });
    expect(likedHref(item({ type: 'forum_topic', id: 't1', topicId: 't1' }))).toEqual({ pathname: '/catalog/forum-topic', params: { topicId: 't1' } });
    expect(likedHref(item({ type: 'forum_message', id: 'm1', topicId: 't1' }))).toEqual({ pathname: '/catalog/forum-topic', params: { topicId: 't1', replyId: 'm1' } });
  });

  it('подписывает, откуда запись', () => {
    expect(likedContext({ type: 'comment', contextTitle: 'Мой пост' })).toBe('Комментарий к посту «Мой пост»');
    expect(likedContext({ type: 'forum_message', contextTitle: 'Экзамен' })).toBe('Форум · Экзамен');
  });
});
