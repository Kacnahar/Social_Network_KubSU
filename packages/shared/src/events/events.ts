import { z } from 'zod';
import { authorSchema } from '../core/author';

// Афиша: события университета. Смотреть может любой вошедший (и гость), отмечаться «Пойду» — студент и преподаватель,
// создавать и менять события — только админ (проверяет сервер).
export const EVENT_CATEGORIES = ['study', 'sport', 'culture', 'cinema', 'career', 'party'] as const;
export const eventCategorySchema = z.enum(EVENT_CATEGORIES);
export type EventCategory = z.infer<typeof eventCategorySchema>;

export const EVENT_TITLE_MAX = 120;
export const EVENT_PLACE_MAX = 160;
export const EVENT_DESCRIPTION_MAX = 3000;
export const EVENT_ORGANIZER_MAX = 120;
export const EVENT_SEARCH_MAX = 100;
// Сколько аватарок «идущих» отдаём вместе с событием
export const EVENT_AVATARS_MAX = 5;

export const eventSchema = z.object({
  eventId: z.string(),
  title: z.string(),
  category: eventCategorySchema,
  // Адрес обложки; null — обложки нет, приложение нарисует заглушку
  coverUrl: z.string().nullable(),
  startsAt: z.iso.datetime(),
  place: z.string(),
  description: z.string(),
  organizer: z.string(),
  // Сколько человек отметилось «Пойду»
  attendeeCount: z.number().int(),
  // Несколько идущих для аватарок (открытые профили; ника комнат здесь не бывает)
  attendees: z.array(authorSchema),
  goingByMe: z.boolean(),
});
export type EventItem = z.infer<typeof eventSchema>;

export const eventsResponseSchema = z.object({ events: z.array(eventSchema) });
export type EventsResponse = z.infer<typeof eventsResponseSchema>;

export const eventResponseSchema = z.object({ event: eventSchema });
export type EventResponse = z.infer<typeof eventResponseSchema>;

// Поиск и фильтр списка: ?category=sport&q=хакатон
export const eventsQuerySchema = z.object({
  category: eventCategorySchema.optional(),
  q: z.string().trim().max(EVENT_SEARCH_MAX).optional(),
});
export type EventsQuery = z.infer<typeof eventsQuerySchema>;

export const createEventRequestSchema = z.object({
  title: z.string().trim().min(1).max(EVENT_TITLE_MAX),
  category: eventCategorySchema,
  coverUrl: z.string().trim().max(500).nullable().default(null),
  startsAt: z.iso.datetime(),
  place: z.string().trim().min(1).max(EVENT_PLACE_MAX),
  description: z.string().trim().max(EVENT_DESCRIPTION_MAX).default(''),
  organizer: z.string().trim().max(EVENT_ORGANIZER_MAX).default(''),
});
export type CreateEventRequest = z.input<typeof createEventRequestSchema>;

// Изменение — любые из этих полей
export const updateEventRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(EVENT_TITLE_MAX),
    category: eventCategorySchema,
    coverUrl: z.string().trim().max(500).nullable(),
    startsAt: z.iso.datetime(),
    place: z.string().trim().min(1).max(EVENT_PLACE_MAX),
    description: z.string().trim().max(EVENT_DESCRIPTION_MAX),
    organizer: z.string().trim().max(EVENT_ORGANIZER_MAX),
  })
  .partial();
export type UpdateEventRequest = z.input<typeof updateEventRequestSchema>;
