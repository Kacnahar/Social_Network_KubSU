import {
  STORY_TTL_HOURS,
  mediaPath,
  type Author,
  type Role,
  type StoryVisibility,
  type StoriesResponse,
  type Story,
  type CreateStoryReplyInput,
  type StoryLikeResponse,
  type StoryGroup,
  type StoryOverlay,
  type StoryTextBg,
  type StoryViewersResponse,
} from '@app/shared';
import { and, asc, desc, eq, gt, inArray, lte, or, sql } from 'drizzle-orm';
import { ApiError } from '../../core/errors';
import { notifySafely, removeNotificationsFor } from '../../core/notifications/service';
import { deleteMedia, type MediaDeps } from '../../core/media/service';
import { blockedIdsOf, notBlockedWith, onBlock } from '../../core/blocks/service';
import { canMention, friendIdsOf } from '../../core/friends/service';
import type { ProfileRef } from '../../core/profile/service';
import type { Db, DbOrTx, Tx } from '../../db/client';
import { z } from 'zod';
import { accounts, mediaFiles, profiles, stories, storyLayerMedia, storyLikes, storyViews } from '../../db/schema';

const TTL_MS = STORY_TTL_HOURS * 60 * 60 * 1000;
const storyNotFound = () => new ApiError(404, 'not_found', 'Такой истории нет', 'stories.notFound');

type StoryRow = typeof stories.$inferSelect;

// При блокировке убираем лайки человека на историях другого (ядро вызывает для обеих сторон)
onBlock(async (tx: Tx, liker: string, author: string) => {
  await tx.delete(storyLikes).where(and(eq(storyLikes.profileId, liker), inArray(storyLikes.storyId, tx.select({ id: stories.id }).from(stories).where(eq(stories.authorProfileId, author)))));
});

// Историю удалили между проверкой и записью (ошибка внешнего ключа) — для человека это «такой истории нет»
const isMissingReference = (error: unknown): boolean => {
  const code = (value: unknown) => (typeof value === 'object' && value !== null && 'code' in value ? value.code : undefined);
  return code(error) === '23503' || code((error as { cause?: unknown })?.cause) === '23503';
};
async function orStoryGone<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (isMissingReference(error)) throw storyNotFound();
    throw error;
  }
}

// Фото с подписью или текст на фоне
export type CreateStoryInput =
  | { mediaId: string; caption: string; overlay?: StoryOverlay | undefined; visibility: StoryVisibility }
  | { type: 'text'; text: string; textBg: StoryTextBg; visibility: StoryVisibility };

// Кто смотрит: профиль (у гостя без профиля — null) и роль аккаунта
export type StoryViewer = { profileId: string | null; role: Role };
// Друзья смотрящего (для историй «только друзьям»), закрытые аккаунты среди авторов и те, с кем у смотрящего блокировка
type Seeing = StoryViewer & { friends: Set<string>; closed: Set<string>; blocked: Set<string> };
async function seeing(db: Db, viewer: StoryViewer, authorIds: string[]): Promise<Seeing> {
  const ids = [...new Set(authorIds)];
  const closed = ids.length === 0 ? [] : await db.select({ id: profiles.id }).from(profiles).where(and(inArray(profiles.id, ids), eq(profiles.isPrivate, true)));
  return { ...viewer, friends: await friendIdsOf(db, viewer.profileId), closed: new Set(closed.map((row) => row.id)), blocked: await blockedIdsOf(db, viewer.profileId) };
}

// Автор видит свои истории всегда. Истории закрытого аккаунта — только его друзьям, какой бы ни была видимость.
// Дальше: «все» — любой вошедший; «студенты» — только студенты; «друзья» — его друзья
function canSee(row: Pick<StoryRow, 'authorProfileId' | 'visibility'>, viewer: Seeing): boolean {
  if (viewer.profileId !== null && row.authorProfileId === viewer.profileId) return true;
  // Блокировка в любую сторону скрывает истории — для заблокированного «такой истории нет»
  if (viewer.blocked.has(row.authorProfileId)) return false;
  if (viewer.closed.has(row.authorProfileId) && !viewer.friends.has(row.authorProfileId)) return false;
  if (row.visibility === 'all') return true;
  if (row.visibility === 'students') return viewer.role === 'student';
  return viewer.friends.has(row.authorProfileId);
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

// Отметки людей, с которыми у смотрящего блокировка (в любую сторону), из истории убираем: их для него нет
function withoutHiddenTags(overlay: StoryOverlay | null, blocked: Set<string>): StoryOverlay | null {
  if (overlay === null || blocked.size === 0) return overlay;
  return { ...overlay, items: overlay.items.filter((item) => item.type !== 'tag' || item.profileId === null || !blocked.has(item.profileId)) };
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
  const active = await db.select().from(stories).where(isActive(now)).orderBy(asc(stories.createdAt), asc(stories.id));
  const sees = await seeing(db, viewer, active.map((row) => row.authorProfileId));
  const rows = active.filter((row) => canSee(row, sees));
  if (rows.length === 0) return { groups: [] };
  const ids = rows.map((row) => row.id);

  const [authors, photos, seen, counts, likes] = await Promise.all([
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
      // Просмотры людей, с которыми у автора блокировка, не считаем (их нет и в списке зрителей)
      .where(and(inArray(storyViews.storyId, ids), notBlockedWith(storyViews.viewerProfileId, viewerProfileId)))
      .groupBy(storyViews.storyId),
    viewerProfileId
      ? db
          .select({ storyId: storyLikes.storyId, profileId: storyLikes.profileId })
          .from(storyLikes)
          // Только мои лайки чужих историй и лайки моих историй (без тех, с кем у меня блокировка)
          .where(
            and(
              inArray(storyLikes.storyId, ids),
              eq(storyLikes.active, true),
              or(eq(storyLikes.profileId, viewerProfileId), inArray(storyLikes.storyId, [...rows.filter((row) => row.authorProfileId === viewerProfileId).map((row) => row.id), viewerProfileId])),
              notBlockedWith(storyLikes.profileId, viewerProfileId),
            ),
          )
      : Promise.resolve([]),
  ]);
  const likedByMe = new Set(likes.filter((row) => row.profileId === viewerProfileId).map((row) => row.storyId));
  const likeCountById = new Map<string, number>();
  for (const row of likes) likeCountById.set(row.storyId, (likeCountById.get(row.storyId) ?? 0) + 1);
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
      overlay: withoutHiddenTags(row.overlay ?? null, sees.blocked),
      createdAt: row.createdAt.toISOString(),
      expiresAt: row.expiresAt.toISOString(),
      // Свою историю считаем просмотренной
      viewedByMe: mine || seenIds.has(row.id),
      viewCount: mine ? (countById.get(row.id) ?? 0) : null,
      likedByMe: likedByMe.has(row.id),
      likeCount: mine ? (likeCountById.get(row.id) ?? 0) : null,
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
    throw new ApiError(400, 'validation_error', 'Не получилось найти загруженное фото. Выберите его ещё раз', 'media.uploadedNotFound');
  }
  // Отметки: кого нельзя отмечать (настройка «Кто может отмечать меня»), того отметка не сохраняется
  if (input.overlay) {
    const kept = [];
    for (const item of input.overlay.items) {
      if (item.type !== 'tag') {
        kept.push(item);
        continue;
      }
      // Отметка — только настоящего человека, которого можно отмечать; имя и никнейм берём из профиля, а не из запроса
      if (item.profileId === null || !z.uuid().safeParse(item.profileId).success || !(await canMention(db, me.profileId, item.profileId))) continue;
      const [person] = await db.select({ name: profiles.displayName, nickname: profiles.username }).from(profiles).where(eq(profiles.id, item.profileId));
      if (person) kept.push({ ...item, name: person.name, nickname: person.nickname });
    }
    input = { ...input, overlay: { ...input.overlay, items: kept } };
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
      throw new ApiError(400, 'validation_error', 'Не получилось найти загруженное фото. Выберите его ещё раз', 'media.uploadedNotFound');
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
  if (created) await notifyTagged(db, me, created.id, input.visibility, input.overlay?.items ?? []);
}

// Отмеченным в истории — уведомление, но только тем, кто эту историю может увидеть
async function notifyTagged(db: Db, me: ProfileRef, storyId: string, visibility: StoryRow['visibility'], items: readonly { type: string; profileId?: string | null }[]): Promise<void> {
  const tagged = [...new Set(items.flatMap((item) => (item.type === 'tag' && item.profileId ? [item.profileId] : [])))];
  for (const profileId of tagged) {
    const [person] = await db.select({ role: accounts.role }).from(profiles).innerJoin(accounts, eq(accounts.id, profiles.accountId)).where(eq(profiles.id, profileId));
    if (!person) continue;
    const viewer = await seeing(db, { profileId, role: person.role }, [me.profileId]);
    if (!canSee({ authorProfileId: me.profileId, visibility }, viewer)) continue;
    await notifySafely(db, { type: 'story_mention', recipientProfileId: profileId, actorProfileId: me.profileId, targetId: me.profileId, subId: storyId });
  }
}

// Удалить фото-слои истории вместе с файлами (до удаления самой истории)
async function deleteLayerFiles(deps: MediaDeps, storyId: string): Promise<void> {
  const layers = await deps.db.select({ mediaId: storyLayerMedia.mediaId }).from(storyLayerMedia).where(eq(storyLayerMedia.storyId, storyId));
  for (const layer of layers) await deleteMedia(deps, layer.mediaId);
}

export async function markViewed(db: Db, me: ProfileRef, storyId: string, now: Date): Promise<void> {
  const story = await loadActive(db, storyId, now);
  if (!canSee(story, await seeing(db, me, [story.authorProfileId]))) throw storyNotFound();
  // Собственные просмотры в список не попадают
  if (story.authorProfileId === me.profileId) return;
  await db.insert(storyViews).values({ storyId, viewerProfileId: me.profileId, viewedAt: now }).onConflictDoNothing();
}

export async function listViewers(db: Db, me: ProfileRef, storyId: string, now: Date): Promise<StoryViewersResponse> {
  const story = await loadActive(db, storyId, now);
  // Чужая скрытая история — «такой истории нет», а не «нельзя»
  if (!canSee(story, await seeing(db, me, [story.authorProfileId]))) throw storyNotFound();
  if (story.authorProfileId !== me.profileId) throw new ApiError(403, 'forbidden', 'Кто посмотрел, видит только автор истории', 'stories.viewersAuthorOnly');
  const rows = await db
    .select({ viewerProfileId: storyViews.viewerProfileId, viewedAt: storyViews.viewedAt })
    .from(storyViews)
    .where(eq(storyViews.storyId, storyId))
    .orderBy(desc(storyViews.viewedAt));
  // Тех, с кем у автора блокировка, в списке зрителей нет
  const blocked = await blockedIdsOf(db, me.profileId);
  const visible = rows.filter((row) => !blocked.has(row.viewerProfileId));
  const viewers = await loadAuthors(db, visible.map((row) => row.viewerProfileId));
  const liked = await db.select({ profileId: storyLikes.profileId }).from(storyLikes).where(and(eq(storyLikes.storyId, storyId), eq(storyLikes.active, true)));
  const likedIds = new Set(liked.map((row) => row.profileId));
  // Ответы здесь не показываем: они приходят автору в личные сообщения
  return {
    viewers: visible.map((row) => ({ viewer: viewers.get(row.viewerProfileId)!, viewedAt: row.viewedAt.toISOString(), liked: likedIds.has(row.viewerProfileId) })),
  };
}

// Куда уходит ответ на историю: в личную переписку с автором. Модуль историй о сообщениях не знает —
// доставку подключает app.ts (её делает модуль сообщений)
export type StoryReplyDelivery = (reply: {
  me: ProfileRef;
  accountId: string;
  authorProfileId: string;
  storyId: string;
  text: string | null;
  gif: NonNullable<CreateStoryReplyInput['gif']> | null;
}) => Promise<{ conversationId: string; messageId: string; notify: boolean }>;

// Ответ на чужую историю: текст и/или GIF. Свою историю ответом не комментируют; зритель при этом считается посмотревшим.
// Ответ появляется в переписке с автором как «Ответ на историю»; нельзя писать автору (блокировка, «Кто может писать мне») —
// ошибка модуля сообщений, и ничего не сохраняется
export async function replyToStory(db: Db, deliver: StoryReplyDelivery, me: ProfileRef, accountId: string, storyId: string, input: CreateStoryReplyInput, now: Date): Promise<void> {
  const story = await loadActive(db, storyId, now);
  if (!canSee(story, await seeing(db, me, [story.authorProfileId]))) throw storyNotFound();
  if (story.authorProfileId === me.profileId) throw new ApiError(400, 'validation_error', 'На свою историю отвечать не нужно', 'stories.replyToOwn');
  const text = input.text && input.text !== '' ? input.text : null;
  const delivered = await deliver({ me, accountId, authorProfileId: story.authorProfileId, storyId, text, gif: input.gif ?? null });
  // Историю могли удалить, пока шла доставка: сообщение остаётся (с «История недоступна»), просмотр не нужен
  await db.insert(storyViews).values({ storyId, viewerProfileId: me.profileId, viewedAt: now }).onConflictDoNothing().catch(() => undefined);
  // Автор заглушил переписку или она у него открыта — уведомления нет (как и push об обычном сообщении)
  if (!delivered.notify) return;
  await notifySafely(db, {
    type: 'story_reply',
    recipientProfileId: story.authorProfileId,
    actorProfileId: me.profileId,
    // Открывается переписка с ответом; subId — само сообщение: удалили его у всех — уведомление исчезает
    targetId: delivered.conversationId,
    subId: delivered.messageId,
    preview: text ?? 'GIF',
  });
}

// ---------- Лайки ----------

// Поставить лайк чужой истории. Зритель при этом считается посмотревшим (автор видит его в списке с сердечком).
// Уведомление автору — только за первый лайк этого человека: снял и поставил снова — второго не будет
export async function likeStory(db: Db, me: ProfileRef, storyId: string, now: Date): Promise<StoryLikeResponse> {
  const story = await loadActive(db, storyId, now);
  if (!canSee(story, await seeing(db, me, [story.authorProfileId]))) throw storyNotFound();
  if (story.authorProfileId === me.profileId) throw new ApiError(400, 'validation_error', 'Свою историю оценить нельзя', 'stories.likeOwn');
  const fresh = await orStoryGone(async () => {
    await db.insert(storyViews).values({ storyId, viewerProfileId: me.profileId, viewedAt: now }).onConflictDoNothing();
    return db.insert(storyLikes).values({ storyId, profileId: me.profileId, active: true, createdAt: now }).onConflictDoNothing().returning({ storyId: storyLikes.storyId });
  });
  if (fresh.length === 0) {
    await db.update(storyLikes).set({ active: true }).where(and(eq(storyLikes.storyId, storyId), eq(storyLikes.profileId, me.profileId)));
    return { liked: true };
  }
  await notifySafely(db, {
    type: 'story_like',
    recipientProfileId: story.authorProfileId,
    actorProfileId: me.profileId,
    // Открывается своя история (её автор — получатель)
    targetId: story.authorProfileId,
    subId: storyId,
  });
  return { liked: true };
}

// Снять свой лайк можно всегда, даже если историю мне больше не показывают (убрали из друзей): иначе лайк остался бы у автора.
// Ответ один и тот же для любой истории — существует она или нет, по нему не узнать
export async function unlikeStory(db: Db, me: ProfileRef, storyId: string): Promise<StoryLikeResponse> {
  await db.update(storyLikes).set({ active: false }).where(and(eq(storyLikes.storyId, storyId), eq(storyLikes.profileId, me.profileId)));
  return { liked: false };
}

// ---------- Превью для «Ответа на историю» в личных сообщениях ----------

export type StoryCard = { authorProfileId: string; mediaType: StoryRow['mediaType']; photoUrl: string | null; textBg: StoryRow['textBg']; text: string | null };

// Какие из этих историй смотрящий видит прямо сейчас (действуют и не скрыты от него) — с данными для маленького превью.
// Остальные (удалены, истекли, скрыты) в ответ не попадают: в переписке для них «История недоступна»
export async function storyCardsFor(db: DbOrTx, viewerProfileId: string, storyIds: string[], now: Date): Promise<Map<string, StoryCard>> {
  const cards = new Map<string, StoryCard>();
  if (storyIds.length === 0) return cards;
  const rows = await db.select().from(stories).where(and(inArray(stories.id, storyIds), isActive(now)));
  if (rows.length === 0) return cards;
  const [viewer] = await db.select({ role: accounts.role }).from(profiles).innerJoin(accounts, eq(accounts.id, profiles.accountId)).where(eq(profiles.id, viewerProfileId));
  if (!viewer) return cards;
  const sees = await seeing(db as Db, { profileId: viewerProfileId, role: viewer.role }, rows.map((row) => row.authorProfileId));
  for (const row of rows) {
    if (!canSee(row, sees)) continue;
    cards.set(row.id, {
      authorProfileId: row.authorProfileId,
      mediaType: row.mediaType,
      photoUrl: row.mediaId ? mediaPath(row.mediaId) : null,
      textBg: row.textBg,
      text: row.mediaType === 'text' ? row.caption.slice(0, 120) : null,
    });
  }
  return cards;
}

export async function deleteStory(deps: MediaDeps, me: ProfileRef, storyId: string, now: Date): Promise<void> {
  const story = await loadActive(deps.db, storyId, now);
  if (!canSee(story, await seeing(deps.db, me, [story.authorProfileId]))) throw storyNotFound();
  if (story.authorProfileId !== me.profileId) throw new ApiError(403, 'forbidden', 'Удалить можно только свою историю', 'stories.deleteOnlyOwn');
  // У истории с фото запись исчезает вместе с записью о фото, у текстовой удаляем саму запись
  await deleteLayerFiles(deps, story.id);
  if (story.mediaId) await deleteMedia(deps, story.mediaId);
  else await deps.db.delete(stories).where(eq(stories.id, story.id));
  await removeNotificationsFor(deps.db, [story.id]);
}

// Фоновая очистка: просроченные истории удаляются вместе с файлами
export async function purgeExpiredStories(deps: MediaDeps, now: Date): Promise<number> {
  const expired = await deps.db.select({ id: stories.id, mediaId: stories.mediaId }).from(stories).where(lte(stories.expiresAt, now));
  for (const story of expired) {
    await deleteLayerFiles(deps, story.id);
    if (story.mediaId) await deleteMedia(deps, story.mediaId);
    else await deps.db.delete(stories).where(eq(stories.id, story.id));
  }
  // Истёкшая история — уведомления о ней тоже не нужны
  await removeNotificationsFor(deps.db, expired.map((story) => story.id));
  return expired.length;
}
