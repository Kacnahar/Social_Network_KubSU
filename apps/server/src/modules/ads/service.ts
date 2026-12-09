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
  type AdStats,
  type AdStatsPeriod,
  type AdStatsTotals,
  type AdSortId,
  type AdsPage,
  type MyAdsPage,
  type Role,
  type SaveAdInput,
} from '@app/shared';
import { and, asc, count, countDistinct, desc, eq, gt, gte, inArray, lte } from 'drizzle-orm';
import { blockSidesOf, isBlockedEitherWay, notBlockedWith, onBlock } from '../../core/blocks/service';
import { ApiError } from '../../core/errors';
import { friendIdsOf } from '../../core/friends/service';
import { deleteMedia, type MediaDeps } from '../../core/media/service';
import { loadAuthors } from '../../core/profile/service';
import { fileContentReport } from '../../core/reports/service';
import { isUniqueViolation, type Db, type DbOrTx, type Tx } from '../../db/client';
import { adContacts, adFavorites, adPhotos, adViews, ads, mediaFiles, profiles } from '../../db/schema';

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
  const [authors, photoRows, since, counts, writable, favorites] = await Promise.all([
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
    viewer.profileId ? db.select({ adId: adFavorites.adId }).from(adFavorites).where(and(eq(adFavorites.profileId, viewer.profileId), inArray(adFavorites.adId, adIds))) : Promise.resolve([]),
  ]);
  const favoriteIds = new Set(favorites.map((row) => row.adId));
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
        favorite: favoriteIds.has(row.id),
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

// День статистики — по московскому времени (ГГГГ-ММ-ДД), чтобы «сегодня» у автора совпадало с часами
// Блокировка убирает избранное друг у друга (как лайки): объявления одного из избранного другого.
// «Написали» остаётся — это уже случившийся факт, кто именно, автор не видит
onBlock(async (tx: Tx, holder: string, author: string) => {
  await tx
    .delete(adFavorites)
    .where(and(eq(adFavorites.profileId, holder), inArray(adFavorites.adId, tx.select({ id: ads.id }).from(ads).where(eq(ads.authorProfileId, author)))));
});

const MOSCOW_MS = 3 * 60 * 60 * 1000;
export const statDay = (at: Date): string => new Date(at.getTime() + MOSCOW_MS).toISOString().slice(0, 10);

// Открыть объявление. Просмотр другого человека записывается для статистики автора (раз в день на человека);
// гости не считаются — у гостя с почтой профиль есть, но он только смотрит
export async function getAd(db: Db, viewer: Viewer, adId: string, now: Date = new Date()): Promise<AdData> {
  const row = await visibleRow(db, adId, viewer, now);
  if (viewer.profileId && viewer.role !== null && viewer.role !== 'guest' && viewer.profileId !== row.authorProfileId) {
    await db.insert(adViews).values({ adId, profileId: viewer.profileId, day: statDay(now) }).onConflictDoNothing();
  }
  return (await toAds(db, [row], viewer, now))[0]!;
}

// Жалоба на объявление: только на видимое и чужое. Повторная от того же человека не дублируется
export async function reportAd(db: Db, viewer: Viewer & { profileId: string }, adId: string, input: { reason: string; details?: string | undefined }, now: Date = new Date()): Promise<void> {
  const row = await visibleRow(db, adId, viewer, now);
  if (row.authorProfileId === viewer.profileId) throw new ApiError(400, 'validation_error', 'На себя пожаловаться нельзя', 'reports.self');
  await fileContentReport(db, { reporterProfileId: viewer.profileId, targetType: 'ad', targetId: adId, targetAuthorProfileId: row.authorProfileId, ...input });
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

// ---------- Избранное, «Мои объявления», статистика ----------

// ♡ — добавить или убрать. Только видимое мне объявление; своё в избранное не попадает (не портит статистику)
export async function setFavorite(db: Db, viewer: Viewer & { profileId: string }, adId: string, on: boolean, now: Date = new Date()): Promise<void> {
  const row = on ? await visibleRow(db, adId, viewer, now) : null;
  if (on && row && row.authorProfileId !== viewer.profileId) {
    await db.insert(adFavorites).values({ adId, profileId: viewer.profileId, createdAt: now }).onConflictDoNothing();
  }
  if (!on) await db.delete(adFavorites).where(and(eq(adFavorites.adId, adId), eq(adFavorites.profileId, viewer.profileId)));
}

// «Избранное»: что я сохранил, новые сверху. Истёкшие и объявления людей, с кем блокировка, не показываются
export async function listFavorites(db: Db, viewer: Viewer & { profileId: string }, offset: number, now: Date = new Date()): Promise<AdsPage> {
  const where = and(eq(adFavorites.profileId, viewer.profileId), gt(ads.expiresAt, now), notBlockedWith(ads.authorProfileId, viewer.profileId));
  const [rows, [total]] = await Promise.all([
    db
      .select({ ad: ads })
      .from(adFavorites)
      .innerJoin(ads, eq(ads.id, adFavorites.adId))
      .where(where)
      .orderBy(desc(adFavorites.createdAt))
      .limit(AD_PAGE_SIZE + 1)
      .offset(offset),
    db.select({ total: count() }).from(adFavorites).innerJoin(ads, eq(ads.id, adFavorites.adId)).where(where),
  ]);
  const page = await toAds(db, rows.slice(0, AD_PAGE_SIZE).map((row) => row.ad), viewer, now);
  return { ads: page, total: Number(total?.total ?? 0), nextOffset: rows.length > AD_PAGE_SIZE ? offset + AD_PAGE_SIZE : null };
}

// Числа статистики за всё время для нескольких объявлений сразу (три запроса на страницу)
async function totalsOf(db: Db, adIds: string[]): Promise<Map<string, AdStatsTotals>> {
  const result = new Map(adIds.map((id) => [id, { views: 0, contacts: 0, favorites: 0 }]));
  if (adIds.length === 0) return result;
  const [views, contacts, favorites] = await Promise.all([
    db.select({ adId: adViews.adId, n: countDistinct(adViews.profileId) }).from(adViews).where(inArray(adViews.adId, adIds)).groupBy(adViews.adId),
    db.select({ adId: adContacts.adId, n: count() }).from(adContacts).where(inArray(adContacts.adId, adIds)).groupBy(adContacts.adId),
    db.select({ adId: adFavorites.adId, n: count() }).from(adFavorites).where(inArray(adFavorites.adId, adIds)).groupBy(adFavorites.adId),
  ]);
  for (const row of views) result.get(row.adId)!.views = Number(row.n);
  for (const row of contacts) result.get(row.adId)!.contacts = Number(row.n);
  for (const row of favorites) result.get(row.adId)!.favorites = Number(row.n);
  return result;
}

// «Мои объявления»: все мои, в том числе с вышедшим сроком, новые сверху, с короткой статистикой
export async function listMyAds(db: Db, viewer: Viewer & { profileId: string }, offset: number, now: Date = new Date()): Promise<MyAdsPage> {
  const rows = await db
    .select()
    .from(ads)
    .where(eq(ads.authorProfileId, viewer.profileId))
    .orderBy(desc(ads.createdAt))
    .limit(AD_PAGE_SIZE + 1)
    .offset(offset);
  const pageRows = rows.slice(0, AD_PAGE_SIZE);
  const [page, totals] = await Promise.all([toAds(db, pageRows, viewer, now), totalsOf(db, pageRows.map((row) => row.id))]);
  return {
    items: page.map((ad) => ({ ad, stats: totals.get(ad.adId)! })),
    nextOffset: rows.length > AD_PAGE_SIZE ? offset + AD_PAGE_SIZE : null,
  };
}

// Статистика — только автору (чужому — «такого объявления нет»). Кто смотрел, не отдаётся никому
export async function adStats(db: Db, viewer: Viewer, adId: string, period: AdStatsPeriod, now: Date = new Date()): Promise<AdStats> {
  const row = await adRow(db, adId);
  if (row.authorProfileId !== viewer.profileId) throw adNotFound();
  const days = Array.from({ length: period }, (_, index) => statDay(new Date(now.getTime() - (period - 1 - index) * DAY_MS)));
  const first = days[0]!;
  // Начало первого дня периода по Москве — граница для «написали» и избранного
  const since = new Date(Date.parse(`${first}T00:00:00.000Z`) - MOSCOW_MS);
  const [totals, views, contacts, favorites] = await Promise.all([
    totalsOf(db, [adId]),
    db.select({ day: adViews.day, n: count() }).from(adViews).where(and(eq(adViews.adId, adId), gte(adViews.day, first))).groupBy(adViews.day),
    db.select({ at: adContacts.createdAt }).from(adContacts).where(and(eq(adContacts.adId, adId), gte(adContacts.createdAt, since))),
    db.select({ at: adFavorites.createdAt }).from(adFavorites).where(and(eq(adFavorites.adId, adId), gte(adFavorites.createdAt, since))),
  ]);
  const byDay = new Map(days.map((day) => [day, { day, views: 0, contacts: 0, favorites: 0 }]));
  for (const item of views) {
    const entry = byDay.get(item.day);
    if (entry) entry.views = Number(item.n);
  }
  for (const item of contacts) {
    const entry = byDay.get(statDay(item.at));
    if (entry) entry.contacts += 1;
  }
  for (const item of favorites) {
    const entry = byDay.get(statDay(item.at));
    if (entry) entry.favorites += 1;
  }
  return { totals: totals.get(adId)!, days: [...byDay.values()] };
}
