// Жалоба на профиль и обращения в поддержку. Жалобы на объявления и форум — в своих модулях (тот же сервис)

import { API_PREFIX, contentReportRequestSchema, supportRequestSchema, type OkResponse } from '@app/shared';
import { eq } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { Db } from '../../db/client';
import { profiles } from '../../db/schema';
import { authenticate } from '../auth/service';
import { hasBlocked } from '../blocks/service';
import { ApiError } from '../errors';
import { hitLimit } from '../limits';
import { requireProfile } from '../profile/service';
import { createSupportRequest } from '../support/service';
import { fileContentReport } from './service';

const idParam = z.uuid();
const notFound = () => new ApiError(404, 'not_found', 'Такого профиля нет', 'profile.notFound');

export function registerReportsRoutes(app: FastifyInstance, { db }: { db: Db }): void {
  // Пожаловаться на профиль могут студент и преподаватель (гость только смотрит). На себя — нельзя.
  // Кто заблокировал жалующегося, для него «не найден» — как и при открытии профиля
  app.post<{ Params: { profileId: string } }>(`${API_PREFIX}/profiles/:profileId/report`, async (request): Promise<OkResponse> => {
    const { accountId } = await authenticate(db, request.headers.authorization);
    const me = await requireProfile(db, accountId, 'react');
    hitLimit('report', accountId);
    const targetId = idParam.parse(request.params.profileId);
    const input = contentReportRequestSchema.parse(request.body ?? {});
    if (targetId === me.profileId) throw new ApiError(400, 'validation_error', 'На себя пожаловаться нельзя', 'reports.self');
    const [target] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.id, targetId));
    if (!target || (await hasBlocked(db, targetId, me.profileId))) throw notFound();
    await fileContentReport(db, { reporterProfileId: me.profileId, targetType: 'profile', targetId, targetAuthorProfileId: targetId, ...input });
    return { ok: true };
  });

  // Обращение в поддержку: любой вошедший. «Отправлено» приложение показывает только после этого ответа
  app.post(`${API_PREFIX}/support`, async (request): Promise<OkResponse> => {
    const { accountId } = await authenticate(db, request.headers.authorization);
    const input = supportRequestSchema.parse(request.body);
    hitLimit('support', accountId);
    await createSupportRequest(db, accountId, input);
    return { ok: true };
  });
}
