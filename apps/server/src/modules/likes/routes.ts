// «Мне нравится»: только свои лайки и только тем, кто вообще может лайкать (гостю — 403).

import { API_PREFIX, LIKES_FILTERS, LIKE_TARGETS, type LikedItemResponse, type LikesPage } from '@app/shared';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { authenticate } from '../../core/auth/service';
import { requireProfile } from '../../core/profile/service';
import type { Db } from '../../db/client';
import { getMyLike, listMyLikes } from './service';

const query = z.object({ type: z.enum(LIKES_FILTERS).default('all'), cursor: z.string().max(100).optional() });
const params = z.object({ type: z.enum(LIKE_TARGETS), id: z.uuid() });

export function registerLikesRoutes(app: FastifyInstance, { db }: { db: Db }): void {
  const LIKES = `${API_PREFIX}/me/likes`;
  const meOf = async (request: FastifyRequest) => requireProfile(db, (await authenticate(db, request.headers.authorization)).accountId, 'react');

  app.get(LIKES, async (request): Promise<LikesPage> => {
    const me = await meOf(request);
    const { type, cursor } = query.parse(request.query);
    return listMyLikes(db, me, type, cursor);
  });

  app.get(`${LIKES}/:type/:id`, async (request): Promise<LikedItemResponse> => {
    const me = await meOf(request);
    const { type, id } = params.parse(request.params);
    return { item: await getMyLike(db, me, type, id) };
  });
}
