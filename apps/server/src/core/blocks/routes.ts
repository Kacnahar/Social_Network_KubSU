// Адреса блокировки. Блокировать могут студент и преподаватель (право 'react'), гость — нет.

import { API_PREFIX, BLOCKS_PER_MINUTE, type BlockResponse, type BlockedPage } from '@app/shared';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import type { Db } from '../../db/client';
import { authenticate } from '../auth/service';
import { ApiError } from '../errors';
import { requireProfile } from '../profile/service';
import { block, listBlocked, unblock } from './service';

const idParam = z.uuid();
const cursorQuery = z.string().max(100).optional();

export function registerBlocksRoutes(app: FastifyInstance, { db }: { db: Db }): void {
  const accountOf = async (request: FastifyRequest) => (await authenticate(db, request.headers.authorization)).accountId;
  const me = async (request: FastifyRequest) => requireProfile(db, await accountOf(request), 'react');

  // Не больше BLOCKS_PER_MINUTE блокировок и разблокировок в минуту на АККАУНТ (не на сеанс и не на IP):
  // сначала узнаём, кто это, потом считаем. Счётчик в памяти сервера, окно — минута с первого запроса
  const windows = new Map<string, { startedAt: number; count: number }>();
  const limited = async (request: FastifyRequest) => {
    const accountId = await accountOf(request);
    const now = Date.now();
    if (windows.size > 10_000) for (const [key, value] of windows) if (now - value.startedAt >= 60_000) windows.delete(key);
    const current = windows.get(accountId);
    const window = current && now - current.startedAt < 60_000 ? current : { startedAt: now, count: 0 };
    window.count += 1;
    windows.set(accountId, window);
    if (window.count > BLOCKS_PER_MINUTE) throw new ApiError(429, 'too_many_requests', 'Слишком много запросов. Подождите минуту', 'common.tooManyRequests');
    return requireProfile(db, accountId, 'react');
  };
  const url = `${API_PREFIX}/users/:profileId/block`;

  app.post<{ Params: { profileId: string } }>(url, async (request): Promise<BlockResponse> => {
    const self = await limited(request);
    await block(db, self.profileId, idParam.parse(request.params.profileId), new Date());
    return { blocked: true };
  });

  app.delete<{ Params: { profileId: string } }>(url, async (request): Promise<BlockResponse> => {
    const self = await limited(request);
    await unblock(db, self.profileId, idParam.parse(request.params.profileId));
    return { blocked: false };
  });

  // Мои заблокированные: новые сверху, по BLOCKED_PAGE_SIZE
  app.get<{ Querystring: { cursor?: string } }>(`${API_PREFIX}/me/blocked`, async (request): Promise<BlockedPage> => {
    const self = await me(request);
    return listBlocked(db, self.profileId, cursorQuery.parse(request.query.cursor));
  });
}
