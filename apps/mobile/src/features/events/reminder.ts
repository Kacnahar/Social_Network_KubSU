import { EVENT_REMINDER_PRESETS, reminderTime, type EventItem, type EventReminderPreset } from '@app/shared';
import { t } from '../../i18n';
import { eventDay, eventTime } from './eventsView';

// «Напомнить»: варианты окна выбора и подписи. Само напоминание хранит и присылает сервер

// passed — время уже прошло: пункт бледный, выбрать нельзя («Своё» не бывает прошедшим)
export type ReminderOption = { preset: EventReminderPreset; label: string; passed: boolean };

export function reminderOptions(event: Pick<EventItem, 'startsAt'>, now: Date): ReminderOption[] {
  return EVENT_REMINDER_PRESETS.map((preset) => {
    const at = reminderTime(event.startsAt, preset);
    return { preset, label: t(`catalog.events.reminder.options.${preset}`), passed: at !== null && at.getTime() <= now.getTime() };
  });
}

// Своё время подходит, если оно впереди и не позже начала события. Иначе — ключ текста ошибки
export function customTimeProblem(event: Pick<EventItem, 'startsAt'>, at: Date, now: Date): string | null {
  if (at.getTime() <= now.getTime()) return t('errors.events.reminderPast');
  if (at.getTime() > new Date(event.startsAt).getTime()) return t('errors.events.reminderAfterStart');
  return null;
}

// Подпись на кнопке, когда напоминание стоит: «Напомню за 2 ч» или «Напомню 7 дек, 18:30»
export function reminderLabel(reminder: EventItem['myReminder']): string {
  if (!reminder) return t('catalog.events.remind');
  if (reminder.preset === 'custom') return t('catalog.events.reminder.label.custom', { day: eventDay(reminder.remindAt), time: eventTime(reminder.remindAt) });
  return t(`catalog.events.reminder.label.${reminder.preset}`);
}

// Можно ли ещё напомнить: событие не началось
export const canRemind = (event: Pick<EventItem, 'startsAt'>, now: Date): boolean => new Date(event.startsAt).getTime() > now.getTime();
