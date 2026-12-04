// Логика редактора историй без экрана: цвета, перевод цветов, доли экрана. Объекты хранятся с долями от 0 до 1, чтобы история
// одинаково выглядела на любом экране.

// 12 цветов в ряду под рисованием и текстом
export const INK_PALETTE = ['#FFFFFF', '#000000', '#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#00C7BE', '#32ADE6', '#007AFF', '#5856D6', '#AF52DE', '#FF2D92'] as const;

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

// Цвет по тону (0–360), насыщенности и яркости (0–1)
export function hsvToHex(h: number, s: number, v: number): string {
  const hue = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = v - c;
  const [r, g, b] = hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0] : hue < 180 ? [0, c, x] : hue < 240 ? [0, x, c] : hue < 300 ? [x, 0, c] : [c, 0, x];
  const hex = (value: number) => Math.round((value + m) * 255).toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}`.toUpperCase();
}

export function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const h = d === 0 ? 0 : max === r ? 60 * (((g - b) / d + 6) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  return { h, s: max === 0 ? 0 : d / max, v: max };
}

// Светлый ли цвет (для подложки под текстом)
export function isLight(hex: string): boolean {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16)) as [number, number, number];
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

// Подложка под текстом: сплошная (fill) или полупрозрачная (soft) — контрастная к цвету текста
export function textBackground(color: string, bg: 'none' | 'fill' | 'soft'): string | undefined {
  if (bg === 'none') return undefined;
  const base = isLight(color) ? '0,0,0' : '255,255,255';
  return bg === 'fill' ? `rgb(${base})` : `rgba(${base},0.5)`;
}

// Перевод между пикселями холста и долями экрана
export const toFraction = (px: number, size: number): number => (size === 0 ? 0 : px / size);
export const fromFraction = (fraction: number, size: number): number => fraction * size;

// Размер шрифта на экране: в объекте он записан для ширины 360
export const scaledFont = (size: number, width: number): number => Math.round((size * width) / 360);

export const clampSize = (value: number, min = 12, max = 120): number => Math.round(Math.max(min, Math.min(max, value)));
export const sliderToValue = (fraction: number, min: number, max: number): number => min + clamp01(fraction) * (max - min);
export const valueToSlider = (value: number, min: number, max: number): number => clamp01((value - min) / (max - min));

let counter = 0;
export const newItemId = (): string => `i${Date.now().toString(36)}${(counter += 1).toString(36)}`;

// Пока тестовые треки (TODO backend / лицензии: настоящие треки подключим позже, воспроизведения нет)
// i18n:off — тестовые данные, не переводятся
export const TEST_TRACKS: readonly { id: string; title: string; artist: string }[] = [
  { id: 't1', title: 'Утренний кофе', artist: 'Тестовый исполнитель' },
  { id: 't2', title: 'Ночная библиотека', artist: 'Студенческий оркестр' },
  { id: 't3', title: 'Перемена', artist: 'Кампус-бэнд' },
  { id: 't4', title: 'Сессия близко', artist: 'Лаборатория' },
  { id: 't5', title: 'Каникулы', artist: 'Летний хор' },
];
// i18n:on
