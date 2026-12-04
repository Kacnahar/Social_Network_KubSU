import model from './data/model.json';
import { centroid, pointsOf } from './geo';
import {
  CHURCH_VIEW, CORRIDOR2_VIEW, CORRIDOR_VIEW, CUBE_VIEW, EAST_VIEW, FLOOR2_VIEW, FLOOR3_VIEW, FLOOR4_VIEW, HALL_VIEW,
  KORP_L_VIEW, NORTH_A_VIEW, NORTH_L_VIEW, NORTH_N_VIEW, PITCH_VIEW, STAIRS_VIEW, START,
} from './terrain';
import type { Vec2 } from './types';

// Куда можно перенестись: быстрые места (кнопки в строке) и помещения из модели (поиск по названию и номеру аудитории).
// Сама карта и логика переноса не меняются — здесь только список и поиск по нему.
export type Where = { position: Vec2; yaw: number; pitch?: number; height?: number };
export type Spot = { id: string; title: string; hint: string; where: Where };

// Самые нужные места сначала; тексты короткие. Порядок — как просили
export const QUICK_PLACES: readonly { title: string; hint: string; where: Where }[] = [
  { title: 'Вход', hint: 'Улица', where: START },
  { title: 'Холл', hint: '1 этаж', where: HALL_VIEW },
  { title: 'Библиотека', hint: 'Корпус', where: NORTH_L_VIEW },
  { title: 'Лестница', hint: '1 этаж', where: STAIRS_VIEW },
  { title: '2 этаж', hint: 'Главный корпус', where: FLOOR2_VIEW },
  { title: '3 этаж', hint: 'Главный корпус', where: FLOOR3_VIEW },
  { title: '4 этаж', hint: 'Главный корпус', where: FLOOR4_VIEW },
  { title: 'Коридор 2 этажа', hint: '2 этаж', where: CORRIDOR2_VIEW },
  { title: 'Корпус А', hint: 'Территория', where: NORTH_A_VIEW },
  { title: 'Корпус С', hint: 'Территория', where: EAST_VIEW },
  { title: 'Корпус Н', hint: 'Территория', where: NORTH_N_VIEW },
  { title: 'Корпус Л', hint: 'Территория', where: KORP_L_VIEW },
  { title: 'Поле', hint: 'Территория', where: PITCH_VIEW },
  { title: 'Церковь', hint: 'Территория', where: CHURCH_VIEW },
  { title: 'Куб', hint: 'Территория', where: CUBE_VIEW },
  { title: 'Коридор', hint: '1 этаж', where: CORRIDOR_VIEW },
];

type ModelPlace = { floor: number | null; level: number | null; title: string; points: number[] };

// Помещения из модели: название, этаж и центр; одинаковые названия на одном этаже не повторяем
export function buildSpots(): Spot[] {
  const spots: Spot[] = QUICK_PLACES.map((place) => ({ id: `q:${place.title}`, ...place }));
  const seen = new Set<string>();
  for (const place of model.places as ModelPlace[]) {
    if (place.level === null || place.floor === null) continue;
    const key = `${place.floor}:${place.title}`;
    if (seen.has(key)) continue;
    seen.add(key);
    // «Холл у ауд. 219» → найдётся и по «219»; показываем с этажом
    spots.push({ id: `m:${key}`, title: place.title, hint: `${place.floor} этаж`, where: { position: centroid(pointsOf(place.points)), yaw: 0, height: place.level } });
  }
  return spots;
}

const norm = (text: string) => text.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();

// Поиск: совпадение с начала слова важнее, чем в середине; быстрые места — выше помещений; не больше limit
export function searchSpots(query: string, spots: readonly Spot[], limit = 8): Spot[] {
  const q = norm(query);
  if (q === '') return [];
  const scored: { spot: Spot; score: number }[] = [];
  for (const spot of spots) {
    const title = norm(spot.title);
    const at = title.indexOf(q);
    if (at < 0) continue;
    const wordStart = at === 0 || title[at - 1] === ' ' || title[at - 1] === '.';
    scored.push({ spot, score: (at === 0 ? 0 : wordStart ? 10 : 20) + (spot.id.startsWith('q:') ? 0 : 5) + title.length / 100 });
  }
  return scored.sort((a, b) => a.score - b.score).slice(0, limit).map((item) => item.spot);
}
