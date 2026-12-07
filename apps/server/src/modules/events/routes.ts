// Запросы МОДУЛЯ «Афиша». Смотреть может любой вошедший, в том числе гость; «Пойду» — студент и преподаватель;
// «Напомнить» — тоже студент и преподаватель; создавать, менять и удалять события может только админ (проверяет сервер, остальным 403).

import {
  API_PREFIX,
  createEventRequestSchema,
  eventsQuerySchema,
  setEventReminderRequestSchema,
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
import { perMinuteLimit } from '../../core/rateLimit';
import type { Db } from '../../db/client';
import { createEvent, deleteEvent, getEvent, listEvents, removeReminder, setAttending, setReminder, updateEvent } from './service';

const idParam = z.uuid();

export function registerEventsRoutes(app: FastifyInstance, { db, config }: { db: Db; config: Config }): void {
  const EVENTS = `${API_PREFIX}/events`;
  const accountOf = async (request: FastifyRequest) => (await authenticate(db, request.headers.authorization)).accountId;
  // Лимиты на человека: «Пойду» и «Напомнить» — 30 нажатий в минуту, изменения событий админом — 20 в минуту
  const tapLimit = perMinuteLimit(30);
  const adminLimit = perMinuteLimit(20);
  // write = 'new' — новое действие («Пойду»): забаненному в соцсети нельзя, как лайк
  const tapper = async (request: FastifyRequest, write?: 'new') => {
    const accountId = await accountOf(request);
    tapLimit(accountId);
    return requireProfile(db, accountId, 'react', write);
  };
  const admin = async (request: FastifyRequest) => {
    const accountId = await accountOf(request);
    await requireAdmin(db, config, accountId);
    adminLimit(accountId);
    return accountId;
  };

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
    const me = await tapper(request, 'new');
    return { event: await setAttending(db, me.profileId, idParam.parse(request.params.eventId), true, new Date()) };
  });

  app.delete<{ Params: { eventId: string } }>(`${EVENTS}/:eventId/attend`, async (request): Promise<EventResponse> => {
    const me = await tapper(request);
    return { event: await setAttending(db, me.profileId, idParam.parse(request.params.eventId), false, new Date()) };
  });

  // «Напомнить»: поставить или поменять ({ preset: '30m' | '2h' | '1d' } или { preset: 'custom', remindAt }), отменить. Гость не может
  app.put<{ Params: { eventId: string } }>(`${EVENTS}/:eventId/reminder`, async (request): Promise<EventResponse> => {
    const me = await tapper(request, 'new');
    const eventId = idParam.parse(request.params.eventId);
    return { event: await setReminder(db, me.profileId, eventId, setEventReminderRequestSchema.parse(request.body), new Date()) };
  });

  app.delete<{ Params: { eventId: string } }>(`${EVENTS}/:eventId/reminder`, async (request): Promise<EventResponse> => {
    const me = await tapper(request);
    return { event: await removeReminder(db, me.profileId, idParam.parse(request.params.eventId)) };
  });

  // Только админ
  app.post(EVENTS, async (request): Promise<EventResponse> => {
    const accountId = await admin(request);
    const input = createEventRequestSchema.parse(request.body);
    return { event: await createEvent(db, accountId, input, new Date()) };
  });

  app.put<{ Params: { eventId: string } }>(`${EVENTS}/:eventId`, async (request): Promise<EventResponse> => {
    const accountId = await admin(request);
    const eventId = idParam.parse(request.params.eventId);
    return { event: await updateEvent(db, accountId, eventId, updateEventRequestSchema.parse(request.body), new Date()) };
  });

  app.delete<{ Params: { eventId: string } }>(`${EVENTS}/:eventId`, async (request): Promise<OkResponse> => {
    await admin(request);
    await deleteEvent(db, idParam.parse(request.params.eventId));
    return { ok: true };
  });
}
