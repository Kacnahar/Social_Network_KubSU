// МОДУЛЬ «Объявления»: вещи, жильё, услуги, вакансии. Пользуется ядром (профиль, блокировки, друзья, фото);
// о других модулях не знает. «Написать автору» приложение открывает запросом модуля сообщений само.

import {
  AD_LIFETIME_DAYS,
  AD_PAGE_SIZE,
  AD_PURGE_AFTER_DAYS,
  can,
  itemDetailsSchema,
  jobDetailsSchema,
  matchesAdFilters,
  matchesAdQuery,
  mediaPath,
  rentDetailsSchema,
  serviceDetailsSchema,
  sortAdsData,
  type AdData,
  type AdFiltersData,
  type AdSortId,
  type AdsPage,
  type Role,
  type SaveAdInput,
} from '@app/shared';
import { and, asc, count, eq, gt, inArray, lte } from 'drizzle-orm';
import { blockSidesOf, isBlockedEitherWay, notBlockedWith } from '../../core/blocks/service';
import { ApiError } from '../../core/errors';
import { friendIdsOf } from '../../core/friends/service';
import { deleteMedia, type MediaDeps } from '../../core/media/service';
import { loadAuthors } from '../../core/profile/service';
import { isUniqueViolation, type Db, type DbOrTx } from '../../db/client';
import { adPhotos, ads, mediaFiles, profiles } from '../../db/schema';

// Кто смотрит: профиль (у гостя без профиля — null), роль и админ ли он
export type Viewer = { profileId: string | null; role: Role | null; isAdmin: boolean };

type AdRow = typeof ads.$inferSelect;

const DAY_MS = 24 * 60 * 60 * 1000;
const lifetimeEnd = (from: Date) => new Date(from.getTime() + AD_LIFETIME_DAYS * DAY_MS);

const adNotFound = () => new ApiError(404, 'not_found', 'Такого объявления нет', 'ads.notFound');
const photosNotFound = () => new ApiError(400, 'validation_error', 'Не получилось найти загруженные фото. Выберите их ещё раз', 'media.uploadedManyNotFound');
// Автору нельзя написать, а контакта нет — публиковать нельзя: покупатель не сможет связаться
const contactRequired = () =>
  new ApiError(409, 'ad_contact_required', 'Вам сейчас нельзя написать. Разрешите сообщения или укажите телефон для связи', 'ads.contactRequired');

// Характеристики из базы читаем через ту же схему, что при записи. Строка старого или испорченного вида
// не роняет весь список: её пропускаем (null) и пишем в журнал только номер объявления
function parseDetails(row: Pick<AdRow, 'id' | 'type' | 'details'>): AdData['details'] | null {
  const schema = row.type === 'item' ? itemDetailsSchema : row.type === 'rent' ? rentDetailsSchema : row.type === 'service' ? serviceDetailsSchema : jobDetailsSchema;
  const parsed = schema.safeParse(row.details);
  if (!parsed.success) console.warn(`ads: пропущено объявление ${row.id} — характеристики не по схеме`);
  return parsed.success ? parsed.data : null;
}

// Одно фото уже прикрепили параллельным запросом (сработала уникальность в базе) — отвечаем понятной ошибкой, а не 500
async function photosRace<T>(action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } catch (error) {
    if (isUniqueViolation(error)) throw photosNotFound();
    throw error;
  }
}

// Принимает ли автор сообщения от незнакомых. «Только друзья» для объявлений — как «Никто» (решение 2026-12-06):
// почти все покупатели автору не друзья
async function acceptsStrangers(db: DbOrTx, profileId: string): Promise<boolean> {
  const [row] = await db.select({ policy: profiles.messagePolicy }).from(profiles).where(eq(profiles.id, profileId));
  return row?.policy === 'all';
}

// Можно ли смотрящему написать автору: роль позволяет, это не он сам, нет блокировки, настройка автора пускает
async function canMessageAuthors(db: Db, viewer: Viewer, authorIds: string[]): Promise<Set<string>> {
  const result = new Set<string>();
  if (!viewer.profileId || !viewer.role || !can(viewer.role, 'message')) return result;
  const unique = [...new Set(authorIds)].filter((id) => id !== viewer.profileId);
  if (unique.length === 0) return result;
  // Три запроса на всю страницу, а не по запросу на каждого автора
  const [policies, blocks, friends] = await Promise.all([
    db.select({ id: profiles.id, policy: profiles.messagePolicy }).from(profiles).where(inArray(profiles.id, unique)),
    blockSidesOf(db, viewer.profileId),
    friendIdsOf(db, viewer.profileId),
  ]);
  for (const { id, policy } of policies) {
    if (policy === 'nobody') continue;
    if (blocks.byMe.has(id) || blocks.againstMe.has(id)) continue;
    if (policy === 'friends' && !friends.has(id)) continue;
    result.add(id);
  }
  return result;
}

async function toAds(db: Db, rows: AdRow[], viewer: Viewer, now: Date): Promise<AdData[]> {
  if (rows.length === 0) return [];
  const adIds = rows.map((row) => row.id);
  const authorIds = [...new Set(rows.map((row) => row.authorProfileId))];
  const [authors, photoRows, since, counts, writable] = await Promise.all([
    loadAuthors(db, authorIds),
    db
      .select({ adId: adPhotos.adId, mediaId: adPhotos.mediaId, width: mediaFiles.width, height: mediaFiles.height })
      .from(adPhotos)
      .innerJoin(mediaFiles, eq(mediaFiles.id, adPhotos.mediaId))
      .where(inArray(adPhotos.adId, adIds))
      .orderBy(asc(adPhotos.position)),
    db.select({ id: profiles.id, createdAt: profiles.createdAt }).from(profiles).where(inArray(profiles.id, authorIds)),
    db
      .select({ authorId: ads.authorProfileId, total: count() })
      .from(ads)
      .where(and(inArray(ads.authorProfileId, authorIds), gt(ads.expiresAt, now)))
      .groupBy(ads.authorProfileId),
    canMessageAuthors(db, viewer, authorIds),
  ]);
  const sinceOf = new Map(since.map((row) => [row.id, row.createdAt.toISOString()]));
  const countOf = new Map(counts.map((row) => [row.authorId, Number(row.total)]));
  return rows.flatMap((row) => {
    const author = authors.get(row.authorProfileId);
    const details = parseDetails(row);
    if (!author || !details) return [];
    const mine = row.authorProfileId === viewer.profileId;
    return [
      {
        adId: row.id,
        type: row.type,
        title: row.title,
        description: row.description,
        price: row.price,
        details,
        photos: photoRows.filter((photo) => photo.adId === row.id).map((photo) => ({ mediaId: photo.mediaId, url: mediaPath(photo.mediaId), width: photo.width ?? 0, height: photo.height ?? 0 })),
        contact: { phone: row.phone, messengers: row.messengers },
        author: { ...author, since: sinceOf.get(row.authorProfileId) ?? row.createdAt.toISOString(), adCount: countOf.get(row.authorProfileId) ?? 0 },
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
        expiresAt: row.expiresAt.toISOString(),
        canEdit: mine || viewer.isAdmin,
        mine,
        canMessage: writable.has(row.authorProfileId),
      },
    ];
  });
}

// Список: активные объявления (не истёкшие), без людей, с которыми у смотрящего блокировка. Фильтры, поиск и
// сортировка — общими правилами из @app/shared (как в окне «Фильтры»). Сейчас отбор идёт в памяти сервера по всем
// активным объявлениям — при десятках тысяч объявлений перенести в запрос к базе (docs/PRE_LAUNCH.md)
export async function listAds(
  db: Db,
  viewer: Viewer,
  query: { filters: AdFiltersData; q: string; sort: AdSortId; offset: number; limit: number; authorId: string | null },
  now: Date = new Date(),
): Promise<AdsPage> {
  const conditions = [gt(ads.expiresAt, now), notBlockedWith(ads.authorProfileId, viewer.profileId)];
  if (query.authorId) conditions.push(eq(ads.authorProfileId, query.authorId));
  const rows = await db.select().from(ads).where(and(...conditions));
  // Для отбора нужны только поля объявления и есть ли фото; полный ответ (автор, фото, «можно написать») —
  // только для объявлений текущей страницы
  const photoCounts = rows.length === 0 ? [] : await db.select({ adId: adPhotos.adId, total: count() }).from(adPhotos).where(inArray(adPhotos.adId, rows.map((row) => row.id))).groupBy(adPhotos.adId);
  const withPhotos = new Set(photoCounts.filter((row) => Number(row.total) > 0).map((row) => row.adId));
  const light = rows.flatMap((row) => {
    const details = parseDetails(row);
    if (!details) return [];
    const ad = {
      adId: row.id,
      type: row.type,
      title: row.title,
      description: row.description,
      price: row.price,
      details,
      photos: withPhotos.has(row.id) ? [{ mediaId: '', url: '', width: 0, height: 0 }] : [],
      createdAt: row.createdAt.toISOString(),
    } as AdData;
    return [{ ad, row }];
  });
  const matched = sortAdsData(
    light.filter(({ ad }) => matchesAdFilters(ad, query.filters) && matchesAdQuery(ad, query.q)).map(({ ad }) => ad),
    query.sort,
  );
  const pageIds = matched.slice(query.offset, query.offset + query.limit).map((ad) => ad.adId);
  const rowOf = new Map(light.map(({ row }) => [row.id, row]));
  const page = await toAds(db, pageIds.map((id) => rowOf.get(id)!), viewer, now);
  const next = query.offset + query.limit;
  return { ads: page, total: matched.length, nextOffset: next < matched.length ? next : null };
}

async function adRow(db: DbOrTx, adId: string): Promise<AdRow> {
  const [row] = await db.select().from(ads).where(eq(ads.id, adId));
  if (!row) throw adNotFound();
  return row;
}

// Открыть одно: истёкшее видят только автор и админ; при блокировке в любую сторону — «такого нет»
async function visibleRow(db: Db, adId: string, viewer: Viewer, now: Date): Promise<AdRow> {
  const row = await adRow(db, adId);
  const own = row.authorProfileId === viewer.profileId;
  if (!own && !viewer.isAdmin) {
    if (row.expiresAt.getTime() <= now.getTime()) throw adNotFound();
    if (await isBlockedEitherWay(db, viewer.profileId, row.authorProfileId)) throw adNotFound();
  }
  return row;
}

export async function getAd(db: Db, viewer: Viewer, adId: string, now: Date = new Date()): Promise<AdData> {
  const row = await visibleRow(db, adId, viewer, now);
  return (await toAds(db, [row], viewer, now))[0]!;
}

// Фото: только свои, загруженные для объявлений, и не прикреплённые к другому объявлению (к этому — можно)
async function checkPhotos(db: DbOrTx, accountId: string, mediaIds: string[], adId: string | null): Promise<void> {
  if (mediaIds.length === 0) return;
  const owned = await db
    .select({ id: mediaFiles.id })
    .from(mediaFiles)
    .where(and(inArray(mediaFiles.id, mediaIds), eq(mediaFiles.ownerAccountId, accountId), eq(mediaFiles.purpose, 'ad')));
  const used = await db.select({ adId: adPhotos.adId }).from(adPhotos).where(inArray(adPhotos.mediaId, mediaIds));
  if (owned.length !== mediaIds.length || used.some((photo) => photo.adId !== adId)) throw photosNotFound();
}

// Проверка, которую обойти экраном нельзя: если автору нельзя написать — нужен телефон для связи
async function requireReachable(db: DbOrTx, authorProfileId: string, input: SaveAdInput): Promise<void> {
  if (input.contact.phone !== null) return;
  if (!(await acceptsStrangers(db, authorProfileId))) throw contactRequired();
}

const columnsOf = (input: SaveAdInput) => ({
  type: input.type,
  title: input.title,
  description: input.description,
  price: input.type === 'job' ? null : input.price,
  details: input.details as Record<string, unknown>,
  phone: input.contact.phone,
  messengers: input.contact.phone === null ? [] : input.contact.messengers,
});

export async function createAd(db: Db, me: { profileId: string; role: Role }, accountId: string, input: SaveAdInput, now: Date = new Date()): Promise<AdData> {
  await requireReachable(db, me.profileId, input);
  const row = await photosRace(() => db.transaction(async (tx) => {
    await checkPhotos(tx, accountId, input.photoMediaIds, null);
    const [created] = await tx
      .insert(ads)
      .values({ ...columnsOf(input), authorProfileId: me.profileId, createdAt: now, updatedAt: now, expiresAt: lifetimeEnd(now) })
      .returning();
    if (input.photoMediaIds.length > 0) {
      await tx.insert(adPhotos).values(input.photoMediaIds.map((mediaId, index) => ({ adId: created!.id, mediaId, position: index + 1 })));
    }
    return created!;
  }));
  return (await toAds(db, [row], { profileId: me.profileId, role: me.role, isAdmin: false }, now))[0]!;
}

// Менять — автор или админ. Тип не меняется. Убранные из объявления фото удаляются с диска
export async function updateAd(deps: MediaDeps, viewer: Viewer, accountId: string, adId: string, input: SaveAdInput, now: Date = new Date()): Promise<AdData> {
  const row = await visibleRow(deps.db, adId, viewer, now);
  const own = row.authorProfileId === viewer.profileId;
  if (!own && !viewer.isAdmin) throw new ApiError(403, 'forbidden', 'Изменить можно только своё объявление', 'ads.editOnlyOwn');
  if (input.type !== row.type) throw new ApiError(400, 'validation_error', 'Тип объявления изменить нельзя', 'ads.typeLocked');
  await requireReachable(deps.db, row.authorProfileId, input);
  const removed = await photosRace(() => deps.db.transaction(async (tx) => {
    const before = await tx.select({ mediaId: adPhotos.mediaId }).from(adPhotos).where(eq(adPhotos.adId, adId));
    // Админ правит чужое объявление: новых фото он добавить не может (фото принадлежат автору), только убрать или переставить
    if (own) await checkPhotos(tx, accountId, input.photoMediaIds, adId);
    else if (input.photoMediaIds.some((id) => !before.some((photo) => photo.mediaId === id))) throw photosNotFound();
    await tx.update(ads).set({ ...columnsOf(input), updatedAt: now }).where(eq(ads.id, adId));
    await tx.delete(adPhotos).where(eq(adPhotos.adId, adId));
    if (input.photoMediaIds.length > 0) await tx.insert(adPhotos).values(input.photoMediaIds.map((mediaId, index) => ({ adId, mediaId, position: index + 1 })));
    return before.map((photo) => photo.mediaId).filter((id) => !input.photoMediaIds.includes(id));
  }));
  for (const mediaId of removed) await deleteMedia(deps, mediaId);
  return getAd(deps.db, viewer, adId, now);
}

// Продлить ещё на 30 дней с сегодняшнего дня — только автор
export async function renewAd(db: Db, viewer: Viewer, adId: string, now: Date = new Date()): Promise<AdData> {
  const row = await adRow(db, adId);
  if (row.authorProfileId !== viewer.profileId) throw adNotFound();
  await db.update(ads).set({ expiresAt: lifetimeEnd(now), updatedAt: now }).where(eq(ads.id, adId));
  return getAd(db, viewer, adId, now);
}

// Удалить — автор или админ; фото уходят с диска
export async function deleteAd(deps: MediaDeps, viewer: Viewer, adId: string, now: Date = new Date()): Promise<void> {
  const row = await visibleRow(deps.db, adId, viewer, now);
  if (row.authorProfileId !== viewer.profileId && !viewer.isAdmin) throw new ApiError(403, 'forbidden', 'Удалить можно только своё объявление', 'ads.deleteOnlyOwn');
  await removeAds(deps, [adId]);
}

async function removeAds(deps: MediaDeps, adIds: string[]): Promise<void> {
  if (adIds.length === 0) return;
  const photos = await deps.db.select({ mediaId: adPhotos.mediaId }).from(adPhotos).where(inArray(adPhotos.adId, adIds));
  await deps.db.delete(ads).where(inArray(ads.id, adIds));
  for (const photo of photos) await deleteMedia(deps, photo.mediaId);
}

// Фоновая уборка: объявления, истёкшие давно (через 90 дней после публикации или продления), удаляются с фото
export async function purgeOldAds(deps: MediaDeps, now: Date): Promise<number> {
  const edge = new Date(now.getTime() - (AD_PURGE_AFTER_DAYS - AD_LIFETIME_DAYS) * DAY_MS);
  const old = await deps.db.select({ id: ads.id }).from(ads).where(lte(ads.expiresAt, edge));
  await removeAds(
    deps,
    old.map((row) => row.id),
  );
  return old.length;
}

export const AD_LIST_LIMIT_MAX = AD_PAGE_SIZE * 5;
