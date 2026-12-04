import { z } from 'zod';
import { roleSchema } from './roles';

// Поиск людей: по имени и фамилии, по @никнейму и по публичному ID (8 цифр, можно с «#»)
export const PEOPLE_SEARCH_MIN = 2;
export const PEOPLE_SEARCH_MAX = 50;
export const PEOPLE_SEARCH_PAGE_SIZE = 20;

export const personItemSchema = z.object({
  profileId: z.string(),
  publicId: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  role: roleSchema,
  isGraduate: z.boolean(),
  username: z.string().nullable(),
});
export type PersonItem = z.infer<typeof personItemSchema>;

export const peopleSearchPageSchema = z.object({
  people: z.array(personItemSchema),
  nextCursor: z.string().nullable(),
});
export type PeopleSearchPage = z.infer<typeof peopleSearchPageSchema>;

// Что ищем: ID, никнейм (начинается с «@») или имя
export type PeopleQuery = { kind: 'id'; value: string } | { kind: 'username'; value: string } | { kind: 'name'; words: string[]; value: string };

// Для поиска: нижний регистр и «ё» как «е»
export const normalizeSearch = (text: string): string => text.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();

// null — запрос слишком короткий
export function parsePeopleQuery(raw: string): PeopleQuery | null {
  const text = normalizeSearch(raw).slice(0, PEOPLE_SEARCH_MAX);
  const id = /^#?\s*(\d{8})$/.exec(text);
  if (id) return { kind: 'id', value: id[1]! };
  if (text.startsWith('@')) {
    const value = text.slice(1).trim();
    return value.length >= 1 ? { kind: 'username', value } : null;
  }
  const value = text.replace(/^#/, '').trim();
  if (value.length < PEOPLE_SEARCH_MIN) return null;
  return { kind: 'name', words: value.split(' ').filter(Boolean).slice(0, 4), value };
}
