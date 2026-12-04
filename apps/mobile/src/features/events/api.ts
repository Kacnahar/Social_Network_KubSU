// Модуль афиши: запросы к серверу
import { eventResponseSchema, eventsResponseSchema, type EventCategory, type EventResponse, type EventsResponse } from '@app/shared';
import { request } from '../../lib/api';

const id = encodeURIComponent;

export function getEvents(token: string, filter: { category?: EventCategory | null; q?: string }): Promise<EventsResponse> {
  const params = new URLSearchParams();
  if (filter.category) params.set('category', filter.category);
  if (filter.q?.trim()) params.set('q', filter.q.trim());
  const query = params.toString();
  return request(`/events${query ? `?${query}` : ''}`, eventsResponseSchema, { token });
}

// «Пойду» и отмена: в ответе уже обновлённое событие (число идущих, «иду ли я»)
export const attendEvent = (token: string, eventId: string): Promise<EventResponse> =>
  request(`/events/${id(eventId)}/attend`, eventResponseSchema, { method: 'POST', token });

export const unattendEvent = (token: string, eventId: string): Promise<EventResponse> =>
  request(`/events/${id(eventId)}/attend`, eventResponseSchema, { method: 'DELETE', token });
