import {
  STORY_TTL_HOURS,
  mediaPath,
  type Author,
  type Role,
  type StoryVisibility,
  type StoriesResponse,
  type Story,
  type CreateStoryReplyRequest,
  type StoryGroup,
  type StoryOverlay,
  type StoryTextBg,
  type StoryViewersResponse,
} from '@app/shared';
import { and, asc, desc, eq, gt, inArray, lte, sql } from 'drizzle-orm';
import { ApiError } from '../../core/errors';
import { deleteMedia, type MediaDeps } from '../../core/media/service';
import type { ProfileRef } from '../../core/profile/service';
import type { Db } from '../../db/client';
import { accounts, mediaFiles, profiles, stories, storyLayerMedia, storyReplies, storyViews } from '../../db/schema';

const TTL_MS = STORY_TTL_HOURS * 60 * 60 * 1000;
const storyNotFound = () => new ApiError(404, 'not_found', 'Такой истории нет');

type StoryRow = typeof stories.$inferSelect;

// Фото с подписью или текст на фоне
export type CreateStoryInput =
  | { mediaId: string; caption: string; overlay?: StoryOverlay | undefined; visibility: StoryVisibility }
  | { type: 'text'; text: string; textBg: StoryTextBg; visibility: StoryVisibility };

// Кто смотрит: профиль (у гостя без профиля — null) и роль аккаунта
export type StoryViewer = { profileId: string | null; role: Role };

// Автор видит свои истории всегда; «все» — любой вошедший; «студенты» — только студенты; «друзья» — друзей на сервере пока нет, значит только автор
function canSee(row: Pick<StoryRow, 'authorProfileId' | 'visibility'>, viewer: StoryViewer): boolean {
  if (viewer.profileId !== null && row.authorProfileId === viewer.profileId) return true;
  if (row.visibility === 'all') return true;
  if (row.visibility === 'students') return viewer.role === 'student';
  return false;
}

async function loadAuthors(db: Db, profileIds: string[]): Promise<Map<string, Author>> {
  if (profileIds.length === 0) return new Map();
  const rows = await db
    .select({ id: profiles.id, displayName: profiles.displayName, avatarMediaId: profiles.avatarMediaId, role: accounts.role })
    .from(profiles)
    .innerJoin(accounts, eq(accounts.id, profiles.accountId))
    .where(inArray(profiles.id, [...new Set(profileIds)]));
  return new Map(
    rows.map((row) => [
      row.id,
      { profileId: row.id, displayName: row.displayName, avatarUrl: row.avatarMediaId ? mediaPath(row.avatarMediaId) : null, role: row.role },
    ]),
  );
}

// Действующая история: срок ещё не вышел. Все запросы модуля идут только через это условие.
const isActive = (now: Date) => gt(stories.expiresAt, now);

async function loadActive(db: Db, storyId: string, now: Date): Promise<StoryRow> {
  const [row] = await db.select().from(stories).where(and(eq(stories.id, storyId), isActive(now)));
  if (!row) throw storyNotFound();
  return row;
}

export async function listStories(db: Db, viewer: StoryViewer, now: Date): Promise<StoriesResponse> {
  const viewerProfileId = viewer.profileId;
  const rows = (await db.select().from(stories).where(isActive(now)).orderBy(asc(stories.createdAt), asc(stories.id))).filter((row) => canSee(row, viewer));
  if (rows.length === 0) return { groups: [] };
  const ids = rows.map((row) => row.id);

  const [authors, photos, seen, counts] = await Promise.all([
    loadAuthors(db, rows.map((row) => row.authorProfileId)),
    db
      .select({ id: mediaFiles.id, width: mediaFiles.width, height: mediaFiles.height })
      .from(mediaFiles)
      .where(inArray(mediaFiles.id, rows.flatMap((row) => (row.mediaId ? [row.mediaId] : [])))),
    viewerProfileId
      ? db
          .select({ storyId: storyViews.storyId })
          .from(storyViews)
          .where(and(inArray(storyViews.storyId, ids), eq(storyViews.viewerProfileId, viewerProfileId)))
      : Promise.resolve([]),
    db
      .select({ storyId: storyViews.storyId, count: sql<number>`count(*)::int` })
      .from(storyViews)
      .where(inArray(storyViews.storyId, ids))
      .groupBy(storyViews.storyId),
  ]);
  const photoById = new Map(photos.map((photo) => [photo.id, photo]));
  const seenIds = new Set(seen.map((row) => row.storyId));
  const countById = new Map(counts.map((row) => [row.storyId, row.count]));

  const groups = new Map<string, StoryGroup & { latest: number }>();
  for (const row of rows) {
    const mine = row.authorProfileId === viewerProfileId;
    const photo = row.mediaId ? photoById.get(row.mediaId) : undefined;
    const story: Story = {
      storyId: row.id,
      visibility: row.visibility,
      mediaType: row.mediaType,
      photo: row.mediaId && photo ? { url: mediaPath(row.mediaId), width: photo.width, height: photo.height } : null,
      textBg: row.textBg,
      caption: row.caption,
      overlay: row.overlay ?? null,
      createdAt: row.createdAt.toISOString(),
      expiresAt: row.expiresAt.toISOString(),
      // Свою историю считаем просмотренной
      viewedByMe: mine || seenIds.has(row.id),
      viewCount: mine ? (countById.get(row.id) ?? 0) : null,
      canDelete: mine,
    };
    const group = groups.get(row.authorProfileId) ?? {
      author: authors.get(row.authorProfileId)!,
      isMine: mine,
      hasUnseen: false,
      stories: [],
      latest: 0,
    };
    group.stories.push(story);
    group.hasUnseen ||= !story.viewedByMe;
    group.latest = Math.max(group.latest, row.createdAt.getTime());
    groups.set(row.authorProfileId, group);
  }

  const rank = (group: StoryGroup) => (group.isMine ? 0 : group.hasUnseen ? 1 : 2);
  const ordered = [...groups.values()].sort((a, b) => rank(a) - rank(b) || b.latest - a.latest);
  return { groups: ordered.map(({ latest: _latest, ...group }) => group) };
}

export async function createStory(
  db: Db,
  me: ProfileRef,
  accountId: string,
  input: CreateStoryInput,
  now: Date,
): Promise<void> {
  if ('type' in input) {
    // Текстовая история: файла нет, только слова и фон
    await db.insert(stories).values({
      authorProfileId: me.profileId,
      mediaId: null,
      mediaType: 'text',
      visibility: input.visibility,
      textBg: input.textBg,
      caption: input.text,
      createdAt: now,
      expiresAt: new Date(now.getTime() + TTL_MS),
    });
    return;
  }
  // Прикрепить можно только своё фото, загруженное для истории и ещё не использованное
  const [owned] = await db
    .select({ id: mediaFiles.id })
    .from(mediaFiles)
    .where(and(eq(mediaFiles.id, input.mediaId), eq(mediaFiles.ownerAccountId, accountId), eq(mediaFiles.purpose, 'story')));
  const [used] = await db.select({ id: stories.id }).from(stories).where(eq(stories.mediaId, input.mediaId));
  if (!owned || used) {
    throw new ApiError(400, 'validation_error', 'Не получилось найти загруженное фото. Выберите его ещё раз');
  }
  // Фото-слои: каждый файл должен быть своим, загруженным для истории и нигде не использованным
  const layerIds = [...new Set((input.overlay?.items ?? []).flatMap((item) => (item.type === 'image' ? [item.mediaId] : [])))];
  if (layerIds.length > 0) {
    const ownLayers = await db
      .select({ id: mediaFiles.id })
      .from(mediaFiles)
      .where(and(inArray(mediaFiles.id, layerIds), eq(mediaFiles.ownerAccountId, accountId), eq(mediaFiles.purpose, 'story')));
    const usedLayers = await db.select({ id: storyLayerMedia.mediaId }).from(storyLayerMedia).where(inArray(storyLayerMedia.mediaId, layerIds));
    const usedAsMain = await db.select({ id: stories.id }).from(stories).where(inArray(stories.mediaId, layerIds));
    if (ownLayers.length !== layerIds.length || usedLayers.length > 0 || usedAsMain.length > 0 || layerIds.includes(input.mediaId)) {
      throw new ApiError(400, 'validation_error', 'Не получилось найти загруженное фото. Выберите его ещё раз');
    }
  }
  const [created] = await db
    .insert(stories)
    .values({
      authorProfileId: me.profileId,
      mediaId: input.mediaId,
      mediaType: 'photo',
      visibility: input.visibility,
      caption: input.caption,
      overlay: input.overlay ?? null,
      createdAt: now,
      expiresAt: new Date(now.getTime() + TTL_MS),
    })
    .returning({ id: stories.id });
  if (created && layerIds.length > 0) await db.insert(storyLayerMedia).values(layerIds.map((mediaId) => ({ storyId: created.id, mediaId })));
}

// Удалить фото-слои истории вместе с файлами (до удаления самой истории)
async function deleteLayerFiles(deps: MediaDeps, storyId: string): Promise<void> {
  const layers = await deps.db.select({ mediaId: storyLayerMedia.mediaId }).from(storyLayerMedia).where(eq(storyLayerMedia.storyId, storyId));
  for (const layer of layers) await deleteMedia(deps, layer.mediaId);
}

export async function markViewed(db: Db, me: ProfileRef, storyId: string, now: Date): Promise<void> {
  const story = await loadActive(db, storyId, now);
  if (!canSee(story, me)) throw storyNotFound();
  // Собственные просмотры в список не попадают
  if (story.authorProfileId === me.profileId) return;
  await db.insert(storyViews).values({ storyId, viewerProfileId: me.profileId, viewedAt: now }).onConflictDoNothing();
}

export async function listViewers(db: Db, me: ProfileRef, storyId: string, now: Date): Promise<StoryViewersResponse> {
  const story = await loadActive(db, storyId, now);
  if (story.authorProfileId !== me.profileId) throw new ApiError(403, 'forbidden', 'Кто посмотрел, видит только автор истории');
  const rows = await db
    .select({ viewerProfileId: storyViews.viewerProfileId, viewedAt: storyViews.viewedAt })
    .from(storyViews)
    .where(eq(storyViews.storyId, storyId))
    .orderBy(desc(storyViews.viewedAt));
  const viewers = await loadAuthors(db, rows.map((row) => row.viewerProfileId));
  // Ответы здесь не показываем: они сохраняются в story_replies и позже перейдут в личные сообщения
  return {
    viewers: rows.map((row) => ({ viewer: viewers.get(row.viewerProfileId)!, viewedAt: row.viewedAt.toISOString() })),
  };
}

// Ответ на чужую историю: текст и/или GIF. Свою историю ответом не комментируют; зритель при этом считается посмотревшим
export async function replyToStory(db: Db, me: ProfileRef, storyId: string, input: CreateStoryReplyRequest, now: Date): Promise<void> {
  const story = await loadActive(db, storyId, now);
  if (!canSee(story, me)) throw storyNotFound();
  if (story.authorProfileId === me.profileId) throw new ApiError(400, 'validation_error', 'На свою историю отвечать не нужно');
  await db.insert(storyViews).values({ storyId, viewerProfileId: me.profileId, viewedAt: now }).onConflictDoNothing();
  await db.insert(storyReplies).values({
    storyId,
    authorProfileId: me.profileId,
    text: input.text && input.text !== '' ? input.text : null,
    gifUrl: input.gif?.url ?? null,
    gifTitle: input.gif?.title ?? null,
    createdAt: now,
  });
}

export async function deleteStory(deps: MediaDeps, me: ProfileRef, storyId: string, now: Date): Promise<void> {
  const story = await loadActive(deps.db, storyId, now);
  if (story.authorProfileId !== me.profileId) throw new ApiError(403, 'forbidden', 'Удалить можно только свою историю');
  // У истории с фото запись исчезает вместе с записью о фото, у текстовой удаляем саму запись
  await deleteLayerFiles(deps, story.id);
  if (story.mediaId) await deleteMedia(deps, story.mediaId);
  else await deps.db.delete(stories).where(eq(stories.id, story.id));
}

// Фоновая очистка: просроченные истории удаляются вместе с файлами
export async function purgeExpiredStories(deps: MediaDeps, now: Date): Promise<number> {
  const expired = await deps.db.select({ id: stories.id, mediaId: stories.mediaId }).from(stories).where(lte(stories.expiresAt, now));
  for (const story of expired) {
    await deleteLayerFiles(deps, story.id);
    if (story.mediaId) await deleteMedia(deps, story.mediaId);
    else await deps.db.delete(stories).where(eq(stories.id, story.id));
  }
  return expired.length;
}
