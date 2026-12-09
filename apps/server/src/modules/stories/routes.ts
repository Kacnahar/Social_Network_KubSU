// Запросы МОДУЛЯ «Истории»: фото с подписью, которое живёт 24 часа.
// Работают только с открытым профилем; ника комнат и personaId здесь не бывает.

import { hitLimit } from '../../core/limits';
import {
  API_PREFIX,
  createStoryReplyRequestSchema,
  createStoryRequestSchema,
  type OkResponse,
  type StoriesResponse,
  type StoryViewersResponse,
} from '@app/shared';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { authenticate } from '../../core/auth/service';
import type { MediaStorage } from '../../core/media/storage';
import { findProfileId, requireProfile } from '../../core/profile/service';
import type { Db } from '../../db/client';
import { accounts } from '../../db/schema';
import { createStory, deleteStory, listStories, listViewers, markViewed, replyToStory } from './service';

const idParam = z.uuid();

export function registerStoriesRoutes(app: FastifyInstance, { db, media }: { db: Db; media: MediaStorage }): void {
  const STORIES = `${API_PREFIX}/stories`;
  const accountOf = async (request: FastifyRequest) => (await authenticate(db, request.headers.authorization)).accountId;

  // Смотреть может любой вошедший, в том числе гость
  app.get(STORIES, async (request): Promise<StoriesResponse> =>
    (async () => {
      const accountId = await accountOf(request);
      const [account] = await db.select({ role: accounts.role }).from(accounts).where(eq(accounts.id, accountId));
      return listStories(db, { profileId: await findProfileId(db, accountId), role: account!.role }, new Date());
    })(),
  );

  app.post(STORIES, async (request): Promise<OkResponse> => {
    const accountId = await accountOf(request);
    const me = await requireProfile(db, accountId, 'publish', 'new');
    hitLimit('story', accountId);
    const input = createStoryRequestSchema.parse(request.body);
    await createStory(db, me, accountId, input, new Date());
    return { ok: true };
  });

  // Отметка «посмотрел» — не публикация: доступна всем, у кого есть профиль
  app.post<{ Params: { storyId: string } }>(`${STORIES}/:storyId/view`, async (request): Promise<OkResponse> => {
    const me = await requireProfile(db, await accountOf(request));
    await markViewed(db, me, idParam.parse(request.params.storyId), new Date());
    return { ok: true };
  });

  // Кто посмотрел и что ответил: только автор. `/views` — основной адрес, `/viewers` оставлен для совместимости
  for (const path of ['views', 'viewers']) {
    app.get<{ Params: { storyId: string } }>(`${STORIES}/:storyId/${path}`, async (request): Promise<StoryViewersResponse> => {
      const me = await requireProfile(db, await accountOf(request));
      return listViewers(db, me, idParam.parse(request.params.storyId), new Date());
    });
  }

  // Ответ на историю: текст и/или GIF; студент и преподаватель (как лайк), гость — 403
  app.post<{ Params: { storyId: string } }>(`${STORIES}/:storyId/replies`, async (request): Promise<OkResponse> => {
    const me = await requireProfile(db, await accountOf(request), 'react', 'new');
    const input = createStoryReplyRequestSchema.parse(request.body);
    await replyToStory(db, me, idParam.parse(request.params.storyId), input, new Date());
    return { ok: true };
  });

  app.delete<{ Params: { storyId: string } }>(`${STORIES}/:storyId`, async (request): Promise<OkResponse> => {
    const me = await requireProfile(db, await accountOf(request), 'publish');
    await deleteStory({ db, media }, me, idParam.parse(request.params.storyId), new Date());
    return { ok: true };
  });
}
