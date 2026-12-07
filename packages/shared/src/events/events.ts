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
// Метка места на 3D карте (заполним, когда на карте появятся точки мероприятий)
export const EVENT_MAP_PLACE_MAX = 64;
// Событие не может длиться дольше двух недель и начинаться позже, чем через год
export const EVENT_MAX_DURATION_MS = 14 * 86_400_000;
export const EVENT_MAX_AHEAD_MS = 366 * 86_400_000;
// Если конец не указан, событие считается идущим 3 часа после начала: потом оно пропадает из списка
export const EVENT_DEFAULT_DURATION_MS = 3 * 3_600_000;

// Когда событие закончилось (для списка и проверок)
export function eventEndsAt(event: { startsAt: string | Date; endsAt: string | Date | null }): Date {
  if (event.endsAt) return new Date(event.endsAt);
  return new Date(new Date(event.startsAt).getTime() + EVENT_DEFAULT_DURATION_MS);
}

// «Напомнить»: за сколько до начала. custom — своё время (remindAt)
export const EVENT_REMINDER_PRESETS = ['30m', '2h', '1d', 'custom'] as const;
export const eventReminderPresetSchema = z.enum(EVENT_REMINDER_PRESETS);
export type EventReminderPreset = z.infer<typeof eventReminderPresetSchema>;
export const EVENT_REMINDER_OFFSET_MS: Record<Exclude<EventReminderPreset, 'custom'>, number> = {
  '30m': 30 * 60_000,
  '2h': 2 * 3_600_000,
  '1d': 86_400_000,
};

// Время напоминания по выбору; null — для этого выбора нужно своё время
export function reminderTime(startsAt: string | Date, preset: EventReminderPreset, custom?: string | Date | null): Date | null {
  if (preset === 'custom') return custom ? new Date(custom) : null;
  return new Date(new Date(startsAt).getTime() - EVENT_REMINDER_OFFSET_MS[preset]);
}

export const eventReminderSchema = z.object({
  preset: eventReminderPresetSchema,
  remindAt: z.iso.datetime(),
});
export type EventReminder = z.infer<typeof eventReminderSchema>;

export const setEventReminderRequestSchema = z.discriminatedUnion('preset', [
  z.object({ preset: z.enum(['30m', '2h', '1d']) }),
  z.object({ preset: z.literal('custom'), remindAt: z.iso.datetime() }),
]);
export type SetEventReminderRequest = z.infer<typeof setEventReminderRequestSchema>;
// Сколько аватарок «идущих» отдаём вместе с событием
export const EVENT_AVATARS_MAX = 5;

export const eventSchema = z.object({
  eventId: z.string(),
  title: z.string(),
  category: eventCategorySchema,
  // Адрес обложки (фото, загруженное на сервер); null — обложки нет, приложение нарисует заглушку
  coverUrl: z.string().nullable(),
  startsAt: z.iso.datetime(),
  // null — конец не указан
  endsAt: z.iso.datetime().nullable(),
  place: z.string(),
  // Метка места на 3D карте; null — пока не задана
  mapPlaceId: z.string().nullable(),
  description: z.string(),
  organizer: z.string(),
  // Сколько человек отметилось «Пойду»
  attendeeCount: z.number().int(),
  // Несколько идущих для аватарок (открытые профили; ника комнат здесь не бывает)
  attendees: z.array(authorSchema),
  goingByMe: z.boolean(),
  // Моё напоминание; null — не просил (у гостя всегда null)
  myReminder: eventReminderSchema.nullable(),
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

const eventFields = {
  title: z.string().trim().min(1).max(EVENT_TITLE_MAX),
  category: eventCategorySchema,
  // Обложка — фото, загруженное админом через /v1/media?purpose=event
  coverMediaId: z.uuid().nullable(),
  startsAt: z.iso.datetime(),
  endsAt: z.iso.datetime().nullable(),
  place: z.string().trim().min(1).max(EVENT_PLACE_MAX),
  mapPlaceId: z.string().trim().min(1).max(EVENT_MAP_PLACE_MAX).nullable(),
  description: z.string().trim().max(EVENT_DESCRIPTION_MAX),
  organizer: z.string().trim().max(EVENT_ORGANIZER_MAX),
};

export const createEventRequestSchema = z.object({
  ...eventFields,
  coverMediaId: eventFields.coverMediaId.default(null),
  endsAt: eventFields.endsAt.default(null),
  mapPlaceId: eventFields.mapPlaceId.default(null),
  description: eventFields.description.default(''),
  organizer: eventFields.organizer.default(''),
});
export type CreateEventRequest = z.input<typeof createEventRequestSchema>;

// Изменение — любые из этих полей
export const updateEventRequestSchema = z.object(eventFields).partial();
export type UpdateEventRequest = z.input<typeof updateEventRequestSchema>;
