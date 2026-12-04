// GIF для постов. Пока ключа GIPHY нет, окно выбора работает на тестовых плитках без картинок.

import { t } from '../../i18n';

export type Gif = {
  id: string;
  title: string;
  // Адрес маленького превью для сетки (у тестовых пусто — рисуется плитка)
  previewUrl: string | null;
  // Адрес самого GIF
  url: string | null;
  width: number;
  height: number;
};

const test = (id: string, titleKey: string, width: number, height: number): Gif => ({ id, get title() { return t(titleKey); }, previewUrl: null, url: null, width, height });

export const TEST_GIFS: readonly Gif[] = [
  test('t1', 'feed.gif.t1', 200, 150),
  test('t2', 'feed.gif.t2', 200, 200),
  test('t3', 'feed.gif.t3', 200, 120),
  test('t4', 'feed.gif.t4', 200, 180),
  test('t5', 'feed.gif.t5', 200, 140),
  test('t6', 'feed.gif.t6', 200, 200),
  test('t7', 'feed.gif.t7', 200, 130),
  test('t8', 'feed.gif.t8', 200, 170),
];

// Тестовый поиск по названию
export const searchTestGifs = (query: string): Gif[] => {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return TEST_GIFS.filter((gif) => words.every((word) => gif.title.toLowerCase().includes(word)));
};

// Делит GIF на столбцы «в шахматном порядке» (первый — в первый, второй — во второй…), чтобы сетка была ровной
export function splitColumns<T>(items: readonly T[], columns: number): T[][] {
  const result: T[][] = Array.from({ length: columns }, () => []);
  items.forEach((item, index) => result[index % columns]?.push(item));
  return result;
}
