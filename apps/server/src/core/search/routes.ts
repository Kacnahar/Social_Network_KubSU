// Поиск людей: GET /v1/people/search?q=&cursor=. Нужен вход (гостю тоже можно — он смотрит профили)

import { API_PREFIX, PEOPLE_SEARCH_MAX, parsePeopleQuery, type PeopleSearchPage } from '@app/shared';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { Db } from '../../db/client';
import { authenticate } from '../auth/service';
import { findProfileId } from '../profile/service';
import { perMinuteLimit } from '../rateLimit';
import { searchPeople } from './service';

const querySchema = z.object({
  q: z.string().max(PEOPLE_SEARCH_MAX * 2).default(''),
  cursor: z.string().max(10).optional(),
});

export function registerSearchRoutes(app: FastifyInstance, { db }: { db: Db }): void {
  // Поиск идёт по мере ввода — с запасом, но не для перебора всей базы
  const limit = perMinuteLimit(60);
  app.get(`${API_PREFIX}/people/search`, async (request): Promise<PeopleSearchPage> => {
    const { accountId } = await authenticate(db, request.headers.authorization);
    limit(accountId);
    const { q, cursor } = querySchema.parse(request.query);
    const query = parsePeopleQuery(q);
    if (!query) return { people: [], nextCursor: null };
    return searchPeople(db, query, cursor, await findProfileId(db, accountId));
  });
}
