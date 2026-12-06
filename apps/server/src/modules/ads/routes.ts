// Запросы МОДУЛЯ «Объявления». Смотреть может любой вошедший, в том числе гость; публиковать — студент
// и преподаватель (право publish); менять и удалять — автор или админ. Ника комнат и personaId здесь не бывает.

import { AD_PAGE_SIZE, AD_SORT_IDS, API_PREFIX, adFiltersSchema, saveAdRequestSchema, type AdData, type AdsPage, type OkResponse } from '@app/shared';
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
import { AD_LIST_LIMIT_MAX, createAd, deleteAd, getAd, listAds, renewAd, updateAd, type Viewer } from './service';

const idParam = z.uuid();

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

  app.get<{ Params: { adId: string } }>(`${ADS}/:adId`, async (request): Promise<AdData> => {
    const viewer = await viewerOf(await accountOf(request));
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
