// Запросы МОДУЛЯ «Объявления». Смотреть может любой вошедший, в том числе гость; публиковать — студент
// и преподаватель (право publish); менять и удалять — автор или админ. Ника комнат и personaId здесь не бывает.

import { contentReportRequestSchema } from '@app/shared';
import { hitLimit } from '../../core/limits';
import { AD_PAGE_SIZE, AD_SORT_IDS, AD_STATS_PERIODS, API_PREFIX, adFiltersSchema, saveAdRequestSchema, type AdData, type AdStats, type AdStatsPeriod, type AdsPage, type MyAdsPage, type OkResponse } from '@app/shared';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { findAdmin } from '../../admin/service';
import type { Config } from '../../config';
import { getAccountStanding } from '../../core/account';
import { authenticate } from '../../core/auth/service';
import { ApiError, unauthorized } from '../../core/errors';
import type { MediaStorage } from '../../core/media/storage';
import { findProfileId, requireProfile } from '../../core/profile/service';
import { perMinuteLimit } from '../../core/rateLimit';
import type { Db } from '../../db/client';
import { AD_LIST_LIMIT_MAX, adStats, createAd, deleteAd, getAd, listAds, listFavorites, listMyAds, renewAd, reportAd, setFavorite, updateAd, type Viewer } from './service';

const idParam = z.uuid();
const pageQuerySchema = z.object({ offset: z.coerce.number().int().min(0).max(5000).default(0) });
const statsQuerySchema = z.object({ days: z.coerce.number().int().default(7).refine((days): days is AdStatsPeriod => (AD_STATS_PERIODS as readonly number[]).includes(days)) });

const listQuerySchema = z.object({
  // Фильтры окна «Фильтры» одной строкой JSON (см. adFiltersSchema)
  filters: z
    .string()
    .max(4000)
    .optional()
    .transform((text, ctx) => {
      if (!text) return adFiltersSchema.parse({});
      try {
        return adFiltersSchema.parse(JSON.parse(text));
      } catch {
        ctx.addIssue({ code: 'custom', message: 'Фильтры не подошли' });
        return z.NEVER;
      }
    }),
  q: z.string().trim().max(100).default(''),
  sort: z.enum(AD_SORT_IDS).default('new'),
  offset: z.coerce.number().int().min(0).max(5000).default(0),
  limit: z.coerce.number().int().min(0).max(AD_LIST_LIMIT_MAX).default(AD_PAGE_SIZE),
  authorId: z.uuid().optional(),
});

export function registerAdsRoutes(app: FastifyInstance, { db, config, media }: { db: Db; config: Config; media: MediaStorage }): void {
  const ADS = `${API_PREFIX}/ads`;
  const deps = { db, media };
  // Не больше 10 новых или изменённых объявлений в минуту на аккаунт
  const writeLimit = perMinuteLimit(10);
  // Список и число «Показать N» дёргаются при каждом изменении фильтров — щедрый, но конечный предел
  const listLimit = perMinuteLimit(120);
  // ♡ — не больше 60 нажатий в минуту
  const favoriteLimit = perMinuteLimit(60);

  const accountOf = async (request: FastifyRequest) => (await authenticate(db, request.headers.authorization)).accountId;
  const viewerOf = async (accountId: string): Promise<Viewer> => {
    const account = await getAccountStanding(db, accountId);
    if (!account) throw unauthorized();
    return { profileId: await findProfileId(db, accountId), role: account.role, isAdmin: (await findAdmin(db, config, accountId)) !== null };
  };

  app.get(ADS, async (request): Promise<AdsPage> => {
    const accountId = await accountOf(request);
    listLimit(accountId);
    const viewer = await viewerOf(accountId);
    const parsed = listQuerySchema.safeParse(request.query);
    if (!parsed.success) throw new ApiError(400, 'validation_error', 'Проверьте введённые данные', 'common.validationError');
    const { filters, q, sort, offset, limit, authorId } = parsed.data;
    return listAds(db, viewer, { filters, q, sort, offset, limit, authorId: authorId ?? null });
  });

  // Избранное и «Мои объявления» — свои списки (у гостя их нет)
  app.get(`${ADS}/favorites`, async (request): Promise<AdsPage> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'react');
    listLimit(accountId);
    const { offset } = pageQuerySchema.parse(request.query);
    return listFavorites(db, { ...(await viewerOf(accountId)), profileId: me.profileId }, offset);
  });

  app.get(`${ADS}/mine`, async (request): Promise<MyAdsPage> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'publish');
    listLimit(accountId);
    const { offset } = pageQuerySchema.parse(request.query);
    return listMyAds(db, { ...(await viewerOf(accountId)), profileId: me.profileId }, offset);
  });

  app.put<{ Params: { adId: string } }>(`${ADS}/:adId/favorite`, async (request): Promise<OkResponse> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'react');
    favoriteLimit(accountId);
    await setFavorite(db, { ...(await viewerOf(accountId)), profileId: me.profileId }, idParam.parse(request.params.adId), true);
    return { ok: true };
  });

  app.delete<{ Params: { adId: string } }>(`${ADS}/:adId/favorite`, async (request): Promise<OkResponse> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'react');
    favoriteLimit(accountId);
    await setFavorite(db, { ...(await viewerOf(accountId)), profileId: me.profileId }, idParam.parse(request.params.adId), false);
    return { ok: true };
  });

  // Жалоба на объявление: студент и преподаватель (гость только смотрит). Повторная не дублируется
  app.post<{ Params: { adId: string } }>(`${ADS}/:adId/report`, async (request): Promise<OkResponse> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'react');
    const input = contentReportRequestSchema.parse(request.body ?? {});
    hitLimit('report', accountId);
    await reportAd(db, { ...(await viewerOf(accountId)), profileId: me.profileId }, idParam.parse(request.params.adId), input);
    return { ok: true };
  });

  // Статистика — только автору объявления
  app.get<{ Params: { adId: string } }>(`${ADS}/:adId/stats`, async (request): Promise<AdStats> => {
    const accountId = await accountOf(request);
    await requireProfile(db, accountId, 'publish');
    listLimit(accountId);
    const parsed = statsQuerySchema.safeParse(request.query);
    if (!parsed.success) throw new ApiError(400, 'validation_error', 'Проверьте введённые данные', 'common.validationError');
    return adStats(db, await viewerOf(accountId), idParam.parse(request.params.adId), parsed.data.days);
  });

  app.get<{ Params: { adId: string } }>(`${ADS}/:adId`, async (request): Promise<AdData> => {
    const accountId = await accountOf(request);
    // Каждое открытие пишет просмотр — частоту ограничиваем, как у списков
    listLimit(accountId);
    const viewer = await viewerOf(accountId);
    return getAd(db, viewer, idParam.parse(request.params.adId));
  });

  app.post(ADS, async (request): Promise<AdData> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'publish', 'new');
    writeLimit(accountId);
    return createAd(db, me, accountId, saveAdRequestSchema.parse(request.body));
  });

  app.put<{ Params: { adId: string } }>(`${ADS}/:adId`, async (request): Promise<AdData> => {
    const accountId = await accountOf(request);
    await requireProfile(db, accountId, 'publish', 'new');
    writeLimit(accountId);
    return updateAd(deps, await viewerOf(accountId), accountId, idParam.parse(request.params.adId), saveAdRequestSchema.parse(request.body));
  });

  app.post<{ Params: { adId: string } }>(`${ADS}/:adId/renew`, async (request): Promise<AdData> => {
    const accountId = await accountOf(request);
    await requireProfile(db, accountId, 'publish', 'new');
    writeLimit(accountId);
    return renewAd(db, await viewerOf(accountId), idParam.parse(request.params.adId));
  });

  app.delete<{ Params: { adId: string } }>(`${ADS}/:adId`, async (request): Promise<OkResponse> => {
    const accountId = await accountOf(request);
    const viewer = await viewerOf(accountId);
    // Админ удаляет любое объявление; остальные — своё, если роль вообще позволяет публиковать
    if (!viewer.isAdmin) await requireProfile(db, accountId, 'publish');
    await deleteAd(deps, viewer, idParam.parse(request.params.adId));
    return { ok: true };
  });
}
