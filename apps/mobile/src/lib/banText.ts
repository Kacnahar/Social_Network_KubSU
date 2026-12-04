// Тексты про бан в соцсети: даты на языке интерфейса (без React, чтобы проверять тестами)
import { t } from '../i18n';
import { dateFormat } from '../i18n/format';

export const banDateText = (iso: string): string => dateFormat({ day: 'numeric', month: 'long' }).format(new Date(iso));

export const banDateTimeText = (iso: string): string => {
  const date = new Date(iso);
  return `${dateFormat({ day: 'numeric', month: 'long' }).format(date)}, ${dateFormat({ hour: '2-digit', minute: '2-digit' }).format(date)}`;
};

// Строка под именем в профиле
export const pausedUntilText = (bannedUntil: string | null): string =>
  bannedUntil ? t('ui.ban.pausedUntil', { date: banDateText(bannedUntil) }) : t('ui.ban.paused');

// Основной текст экрана «Создать» у забаненного
export const pausedBodyText = (bannedUntil: string | null): string =>
  bannedUntil ? t('ui.ban.bodyUntil', { date: banDateText(bannedUntil) }) : t('ui.ban.body');
