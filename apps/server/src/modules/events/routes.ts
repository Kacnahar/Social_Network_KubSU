// Запросы МОДУЛЯ «Афиша». Смотреть может любой вошедший, в том числе гость; «Пойду» — студент и преподаватель;
// создавать, менять и удалять события может только админ (проверяет сервер, остальным 403).

import {
  API_PREFIX,
  createEventRequestSchema,
  eventsQuerySchema,
  updateEventRequestSchema,
  type EventResponse,
  type EventsResponse,
  type OkResponse,
} from '@app/shared';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { requireAdmin } from '../../admin/service';
import type { Config } from '../../config';
import { authenticate } from '../../core/auth/service';
import { findProfileId, requireProfile } from '../../core/profile/service';
import type { Db } from '../../db/client';
import { createEvent, deleteEvent, getEvent, listEvents, setAttending, updateEvent } from './service';

const idParam = z.uuid();

export function registerEventsRoutes(app: FastifyInstance, { db, config }: { db: Db; config: Config }): void {
  const EVENTS = `${API_PREFIX}/events`;
  const accountOf = async (request: FastifyRequest) => (await authenticate(db, request.headers.authorization)).accountId;

  app.get(EVENTS, async (request): Promise<EventsResponse> => {
    const accountId = await accountOf(request);
    const query = eventsQuerySchema.parse(request.query);
    return { events: await listEvents(db, await findProfileId(db, accountId), query, new Date()) };
  });

  app.get<{ Params: { eventId: string } }>(`${EVENTS}/:eventId`, async (request): Promise<EventResponse> => {
    const accountId = await accountOf(request);
    return { event: await getEvent(db, await findProfileId(db, accountId), idParam.parse(request.params.eventId)) };
  });

  // «Пойду»: как лайк — гость не может (право 'react')
  app.post<{ Params: { eventId: string } }>(`${EVENTS}/:eventId/attend`, async (request): Promise<EventResponse> => {
    const me = await requireProfile(db, await accountOf(request), 'react', 'new');
    return { event: await setAttending(db, me.profileId, idParam.parse(request.params.eventId), true, new Date()) };
  });

  app.delete<{ Params: { eventId: string } }>(`${EVENTS}/:eventId/attend`, async (request): Promise<EventResponse> => {
    const me = await requireProfile(db, await accountOf(request), 'react');
    return { event: await setAttending(db, me.profileId, idParam.parse(request.params.eventId), false, new Date()) };
  });

  // Только админ
  app.post(EVENTS, async (request): Promise<EventResponse> => {
    const accountId = await accountOf(request);
    await requireAdmin(db, config, accountId);
    const input = createEventRequestSchema.parse(request.body);
    return { event: await createEvent(db, accountId, input, new Date()) };
  });

  app.put<{ Params: { eventId: string } }>(`${EVENTS}/:eventId`, async (request): Promise<EventResponse> => {
    await requireAdmin(db, config, await accountOf(request));
    const input = updateEventRequestSchema.parse(request.body);
    return { event: await updateEvent(db, idParam.parse(request.params.eventId), input) };
  });

  app.delete<{ Params: { eventId: string } }>(`${EVENTS}/:eventId`, async (request): Promise<OkResponse> => {
    await requireAdmin(db, config, await accountOf(request));
    await deleteEvent(db, idParam.parse(request.params.eventId));
    return { ok: true };
  });
}
