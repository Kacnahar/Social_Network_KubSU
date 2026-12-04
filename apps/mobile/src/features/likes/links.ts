import type { LikedItem } from '@app/shared';
import { t } from '../../i18n';

// Куда ведёт пункт «Мне нравится»
export function likedHref(item: LikedItem) {
  if (item.type === 'post') return { pathname: '/posts/[postId]' as const, params: { postId: item.postId as string } };
  if (item.type === 'comment') return { pathname: '/posts/[postId]' as const, params: { postId: item.postId as string, commentId: item.id } };
  if (item.type === 'forum_topic') return { pathname: '/catalog/forum-topic' as const, params: { topicId: item.topicId as string } };
  return { pathname: '/catalog/forum-topic' as const, params: { topicId: item.topicId as string, replyId: item.id } };
}

// Серая строка под текстом: что это и откуда
export function likedContext(item: Pick<LikedItem, 'type' | 'contextTitle'>): string {
  if (item.type === 'post') return t('feed.liked.ctxPost');
  if (item.type === 'comment') return t('feed.liked.ctxComment', { title: item.contextTitle ?? '' });
  if (item.type === 'forum_topic') return t('feed.liked.ctxTopic');
  return t('feed.liked.ctxForum', { title: item.contextTitle ?? '' });
}
