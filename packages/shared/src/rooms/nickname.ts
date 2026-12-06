export const NICKNAME_MIN_LENGTH = 3;
export const NICKNAME_MAX_LENGTH = 20;
export const NICKNAME_CHANGE_INTERVAL_DAYS = 30;

// Слова из букв, цифр и «_»; между словами — один пробел или один дефис, по краям их нет
const NICKNAME_PATTERN = /^[A-Za-zА-Яа-яЁё0-9_]+(?:[ -][A-Za-zА-Яа-яЁё0-9_]+)*$/;

const RESERVED = ['admin', 'administrator', 'moderator', 'support', 'system', 'админ', 'администратор', 'модератор', 'поддержка', 'система'];

export type NicknameProblem = 'too_short' | 'too_long' | 'bad_characters' | 'reserved';

export function normalizeNickname(raw: string): string {
  // Несколько пробелов подряд — один: «Тихий  лис» и «Тихий лис» — один ник
  return raw.trim().replace(/\s+/g, ' ');
}

// Ключ для проверки уникальности: «Ёжик» и «ежик» считаются одним ником
export function nicknameKey(nickname: string): string {
  return normalizeNickname(nickname).toLowerCase().replaceAll('ё', 'е');
}

export function checkNickname(raw: string): NicknameProblem | null {
  const nickname = normalizeNickname(raw);
  if (nickname.length < NICKNAME_MIN_LENGTH) return 'too_short';
  if (nickname.length > NICKNAME_MAX_LENGTH) return 'too_long';
  if (!NICKNAME_PATTERN.test(nickname)) return 'bad_characters';
  // Служебные слова ловим и с пробелами и дефисами внутри: «ad min», «мо-дера-тор»
  if (RESERVED.includes(nicknameKey(nickname).replace(/[ -]/g, ''))) return 'reserved';
  return null;
}

export const NICKNAME_PROBLEM_TEXT: Record<NicknameProblem, string> = {
  too_short: `Ник должен быть не короче ${NICKNAME_MIN_LENGTH} символов`,
  too_long: `Ник должен быть не длиннее ${NICKNAME_MAX_LENGTH} символов`,
  bad_characters: 'В нике можно использовать только буквы, цифры, «_», одиночные пробел и дефис внутри ника',
  reserved: 'Этот ник занят',
};
