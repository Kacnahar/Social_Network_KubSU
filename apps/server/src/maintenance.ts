// Фоновая уборка всего сервера: просроченные истории, давно истёкшие объявления, темы форума с вышедшим сроком и загруженные, но нигде не использованные фото.
// Живёт вне модулей, потому что должна знать обо всех местах, где фото может использоваться.

import { and, eq, isNull, lte } from 'drizzle-orm';
import { deleteAccount } from './core/account';
import { findAbandonedGuestIds } from './core/auth/service';
import { purgeExpiredMailChanges } from './core/auth/credentials';
import { purgeOldNotifications } from './core/notifications/service';
import { deleteMedia, type MediaDeps } from './core/media/service';
import { adPhotos, dmAttachments, events, forumMessageAttachments, forumTopicPhotos, mediaFiles, postPhotos, profiles, stories, storyLayerMedia, supportRequestMedia } from './db/schema';
import { purgeOldAds } from './modules/ads/service';
import { sendDueReminders } from './modules/events/service';
import { purgeExpiredForumTopics } from './modules/forum/service';
import { purgeExpiredStories } from './modules/stories/service';

const UNUSED_MEDIA_AGE_MS = 24 * 60 * 60 * 1000;
const INTERVAL_MS = 10 * 60 * 1000;
// Темы форума удаляются точнее — раз в минуту (таймер темы виден людям обратным отсчётом); напоминания Афиши — тоже раз в минуту
const FORUM_INTERVAL_MS = 60 * 1000;

// Человек выбрал фото, но не сохранил профиль, пост, историю или сообщение — через сутки файл удаляется
export async function purgeUnusedMedia(deps: MediaDeps, now: Date): Promise<number> {
  const unused = await deps.db
    .select({ id: mediaFiles.id })
    .from(mediaFiles)
    .leftJoin(profiles, eq(profiles.avatarMediaId, mediaFiles.id))
    .leftJoin(postPhotos, eq(postPhotos.mediaId, mediaFiles.id))
    .leftJoin(forumTopicPhotos, eq(forumTopicPhotos.mediaId, mediaFiles.id))
    .leftJoin(stories, eq(stories.mediaId, mediaFiles.id))
    .leftJoin(storyLayerMedia, eq(storyLayerMedia.mediaId, mediaFiles.id))
    .leftJoin(dmAttachments, eq(dmAttachments.mediaId, mediaFiles.id))
    .leftJoin(adPhotos, eq(adPhotos.mediaId, mediaFiles.id))
    .leftJoin(forumMessageAttachments, eq(forumMessageAttachments.mediaId, mediaFiles.id))
    .leftJoin(events, eq(events.coverMediaId, mediaFiles.id))
    .leftJoin(supportRequestMedia, eq(supportRequestMedia.mediaId, mediaFiles.id))
    .where(
      and(
        lte(mediaFiles.createdAt, new Date(now.getTime() - UNUSED_MEDIA_AGE_MS)),
        isNull(profiles.id),
        isNull(postPhotos.postId),
        isNull(forumTopicPhotos.topicId),
        isNull(stories.id),
        isNull(storyLayerMedia.storyId),
        isNull(dmAttachments.messageId),
        isNull(adPhotos.adId),
        isNull(forumMessageAttachments.messageId),
        isNull(events.id),
        isNull(supportRequestMedia.requestId),
      ),
    );
  for (const file of unused) await deleteMedia(deps, file.id);
  return unused.length;
}

// Гости без регистрации, чья сессия закончилась: аккаунт больше никому не доступен
export async function purgeAbandonedGuests(deps: MediaDeps, now: Date): Promise<number> {
  const ids = await findAbandonedGuestIds(deps.db, now);
  for (const id of ids) await deleteAccount(deps, id);
  return ids.length;
}

export async function runMaintenance(deps: MediaDeps, now: Date): Promise<void> {
  await purgeAbandonedGuests(deps, now);
  await purgeExpiredStories(deps, now);
  await purgeOldAds(deps, now);
  await purgeExpiredForumTopics(deps, now);
  await purgeUnusedMedia(deps, now);
  await purgeExpiredMailChanges(deps.db, now);
  await purgeOldNotifications(deps.db, now);
}

export function startMaintenance(deps: MediaDeps, onError: (error: unknown) => void): () => void {
  const tick = () => runMaintenance(deps, new Date()).catch(onError);
  void tick();
  const timer = setInterval(tick, INTERVAL_MS);
  const forumTimer = setInterval(() => {
    void purgeExpiredForumTopics(deps, new Date()).catch(onError);
    void sendDueReminders(deps.db, new Date(), onError).catch(onError);
  }, FORUM_INTERVAL_MS);
  return () => {
    clearInterval(timer);
    clearInterval(forumTimer);
  };
}
