import type { NotificationItem, NotificationType } from '@app/shared';
import { t } from '../../i18n';

// Одна и та же фраза в двух числах: «Анна оценила…» и «Анна и ещё 5 оценили…». Ключи — таблицей с полными именами
const ACTIONS: Record<NotificationType, { one: () => string; many: () => string }> = {
  post_comment: { one: () => t('feed.notifications.action.post_comment'), many: () => t('feed.notifications.actionMany.post_comment') },
  comment_reply: { one: () => t('feed.notifications.action.comment_reply'), many: () => t('feed.notifications.actionMany.comment_reply') },
  post_like: { one: () => t('feed.notifications.action.post_like'), many: () => t('feed.notifications.actionMany.post_like') },
  comment_like: { one: () => t('feed.notifications.action.comment_like'), many: () => t('feed.notifications.actionMany.comment_like') },
  post_mention: { one: () => t('feed.notifications.action.post_mention'), many: () => t('feed.notifications.actionMany.post_mention') },
  friend_request: { one: () => t('feed.notifications.action.friend_request'), many: () => t('feed.notifications.actionMany.friend_request') },
  friend_accept: { one: () => t('feed.notifications.action.friend_accept'), many: () => t('feed.notifications.actionMany.friend_accept') },
  story_mention: { one: () => t('feed.notifications.action.story_mention'), many: () => t('feed.notifications.actionMany.story_mention') },
  story_reply: { one: () => t('feed.notifications.action.story_reply'), many: () => t('feed.notifications.actionMany.story_reply') },
  story_like: { one: () => t('feed.notifications.action.story_like'), many: () => t('feed.notifications.actionMany.story_like') },
  forum_reply: { one: () => t('feed.notifications.action.forum_reply'), many: () => t('feed.notifications.actionMany.forum_reply') },
  forum_like: { one: () => t('feed.notifications.action.forum_like'), many: () => t('feed.notifications.actionMany.forum_like') },
  forum_best_answer: { one: () => t('feed.notifications.action.forum_best_answer'), many: () => t('feed.notifications.actionMany.forum_best_answer') },
  direct_message: { one: () => t('feed.notifications.action.direct_message'), many: () => t('feed.notifications.actionMany.direct_message') },
  event_reminder: { one: () => t('feed.notifications.action.event_reminder'), many: () => t('feed.notifications.actionMany.event_reminder') },
};

// Строка уведомления в две части: «кто» (рисуется жирным) и «что сделал»
export function notificationParts(item: Pick<NotificationItem, 'type' | 'actor' | 'othersCount'>): { who: string; action: string } {
  // Напоминание Афиши — не действие другого человека: «Афиша напоминает о событии»
  if (item.type === 'event_reminder') return { who: t('feed.notifications.afisha'), action: ACTIONS.event_reminder.one() };
  const name = item.actor?.displayName ?? t('feed.notifications.someone');
  const others = Math.max(0, item.othersCount);
  const who = others > 0 ? `${name} ${t('feed.notifications.andMore', { count: others })}` : name;
  return { who, action: (others > 0 ? ACTIONS[item.type].many : ACTIONS[item.type].one)() };
}

export const notificationText = (item: Pick<NotificationItem, 'type' | 'actor' | 'othersCount'>): string => {
  const { who, action } = notificationParts(item);
  return `${who} ${action}`;
};
