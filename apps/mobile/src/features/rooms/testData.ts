// Выдуманные люди для макета «Знакомые» (app/rooms/friends.tsx). Настоящих людей и запросов к серверу здесь нет.
// null — ступень ещё не открыта: экран сам подставит перевод «Откроется на … ступени»

export type Pair = {
  id: string;
  nickname: string;
  // 0 — совпало, ничего не открыто; 1 — факультет, курс, интересы; 2 — имя и соцсеть
  step: 0 | 1 | 2;
  facts: string | null;
  identity: string | null;
};

export const EXAMPLES: Pair[] = [
  { id: 'e1', nickname: 'Тихий кит', step: 2, facts: 'Журналистика · 3 курс · кино, бег', identity: 'Даша · tg: @example_dasha' },
  { id: 'e2', nickname: 'Северный ветер', step: 1, facts: 'Математика · 2 курс · шахматы, гитара', identity: null },
  { id: 'e3', nickname: 'Мятный чай', step: 0, facts: null, identity: null },
];
