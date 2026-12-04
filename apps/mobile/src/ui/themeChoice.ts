// Выбор темы человеком: светлая, тёмная или «как в системе». Чистые функции без зависимостей — их проверяют автотесты
import { t } from '../i18n';
export type ThemeChoice = 'system' | 'light' | 'dark';

export const THEME_CHOICES: readonly { value: ThemeChoice; label: string }[] = [
  { value: 'light', get label() { return t('ui.theme.light'); } },
  { value: 'dark', get label() { return t('ui.theme.dark'); } },
  { value: 'system', get label() { return t('ui.theme.system'); } },
];

export const isThemeChoice = (value: unknown): value is ThemeChoice => value === 'system' || value === 'light' || value === 'dark';

// Какая тема действует сейчас: выбор человека сильнее системной
export const resolveScheme = (choice: ThemeChoice, system: 'light' | 'dark'): 'light' | 'dark' => (choice === 'system' ? system : choice);

export const themeChoiceLabel = (choice: ThemeChoice): string => THEME_CHOICES.find((item) => item.value === choice)?.label ?? t('ui.theme.system');
