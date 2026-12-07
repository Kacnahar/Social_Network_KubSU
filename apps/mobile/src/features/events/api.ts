// Модуль афиши: запросы к серверу
import { eventResponseSchema, eventsResponseSchema, type EventCategory, type EventResponse, type EventsResponse, type SetEventReminderRequest } from '@app/shared';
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

// Одно событие (по ссылке или из уведомления); 404 — события больше нет
export const getEvent = (token: string, eventId: string): Promise<EventResponse> => request(`/events/${id(eventId)}`, eventResponseSchema, { token });

// «Напомнить»: поставить или поменять (за 30 минут / 2 часа / 1 день или своё время) и отменить
export const setEventReminder = (token: string, eventId: string, body: SetEventReminderRequest): Promise<EventResponse> =>
  request(`/events/${id(eventId)}/reminder`, eventResponseSchema, { method: 'PUT', token, body });

export const removeEventReminder = (token: string, eventId: string): Promise<EventResponse> =>
  request(`/events/${id(eventId)}/reminder`, eventResponseSchema, { method: 'DELETE', token });
