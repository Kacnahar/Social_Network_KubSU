import type { NotificationItem } from '@app/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n';
import { notificationParts, notificationText } from './format';
import { safePushPath } from './pushLink';

const anna = { profileId: 'p1', displayName: 'Анна Соколова', avatarUrl: null, role: 'student' as const };
const item = (patch: Partial<NotificationItem>): Pick<NotificationItem, 'type' | 'actor' | 'othersCount'> => ({ type: 'post_comment', actor: anna, othersCount: 0, ...patch });

describe('текст уведомления', () => {
  beforeEach(() => setLanguage('ru'));

  it('напоминание Афиши — от «Афиши», а не от человека', () => {
    expect(notificationText(item({ type: 'event_reminder', actor: null }))).toBe('Афиша напоминает о событии');
  });

  it('один человек', () => {
    expect(notificationText(item({}))).toBe('Анна Соколова прокомментировал(а) вашу публикацию');
    expect(notificationParts(item({ type: 'friend_request' }))).toEqual({ who: 'Анна Соколова', action: 'хочет добавить вас в друзья' });
  });

  it('несколько человек: «и ещё N» и множественное число глагола', () => {
    expect(notificationText(item({ type: 'post_like', othersCount: 5 }))).toBe('Анна Соколова и ещё 5 оценили вашу публикацию');
    expect(notificationText(item({ type: 'forum_like', othersCount: 1 }))).toBe('Анна Соколова и ещё 1 оценили вашу запись на форуме');
  });

  it('автора больше не видно — «Пользователь»', () => {
    expect(notificationText(item({ type: 'story_reply', actor: null }))).toBe('Пользователь ответил(а) на вашу историю');
  });

  it('другие языки', () => {
    setLanguage('en');
    expect(notificationText(item({ type: 'post_like', othersCount: 1 }))).toBe('Анна Соколова and 1 other liked your post');
    expect(notificationText(item({ type: 'post_like', othersCount: 5 }))).toBe('Анна Соколова and 5 others liked your post');
    setLanguage('hy');
    expect(notificationText(item({ type: 'post_like', othersCount: 5 }))).toBe('Анна Соколова և ևս 5 հոգի հավանեցին ձեր հրապարակումը');
  });
});

describe('адрес из push', () => {
  it('пропускает только пути внутри приложения', () => {
    expect(safePushPath('/posts/abc?commentId=d')).toBe('/posts/abc?commentId=d');
    expect(safePushPath('/notifications')).toBe('/notifications');
  });

  it('отбрасывает чужое', () => {
    for (const bad of ['//evil.com', 'https://evil.com', 'javascript:alert(1)', '/\\evil.com', 'posts/1', '', '/a\nb', null, undefined, 5, { url: '/x' }, `/${'a'.repeat(600)}`]) {
      expect(safePushPath(bad)).toBeNull();
    }
  });
});
