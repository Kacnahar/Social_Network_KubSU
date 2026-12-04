import { t } from '../../i18n';

// Приветствие по времени суток: утро 5–12, день 12–17, вечер 17–23, ночь 23–5
export function greetingFor(now: Date, firstName: string | null): string {
  const hour = now.getHours();
  const greeting =
    hour >= 5 && hour < 12
      ? t('catalog.greeting.morning')
      : hour >= 12 && hour < 17
        ? t('catalog.greeting.day')
        : hour >= 17 && hour < 23
          ? t('catalog.greeting.evening')
          : t('catalog.greeting.night');
  return firstName ? t('catalog.greeting.withName', { greeting, name: firstName }) : greeting;
}

// Имя для приветствия: первое слово из «Имя Фамилия»; у гостя имени нет
export function firstNameOf(displayName: string | null | undefined, isGuest: boolean): string | null {
  if (isGuest) return null;
  return displayName?.trim().split(/\s+/)[0] || null;
}
