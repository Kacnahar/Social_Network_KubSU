// Поиск людей: по имени и фамилии, по @никнейму и по публичному ID. Это ядро (профили — ядро).
// Заблокированных в любую сторону не показываем; закрытые аккаунты находятся (их шапка открыта всем)

import { PEOPLE_SEARCH_PAGE_SIZE, mediaPath, type PeopleQuery, type PeopleSearchPage } from '@app/shared';
import { and, asc, eq, sql, type SQL } from 'drizzle-orm';
import type { Db } from '../../db/client';
import { accounts, profiles } from '../../db/schema';
import { notBlockedWith } from '../blocks/service';
import { ApiError } from '../errors';

// Не больше 10 страниц подгрузки на один запрос
const MAX_OFFSET = PEOPLE_SEARCH_PAGE_SIZE * 10;

// % и _ в запросе — обычные символы, а не шаблон LIKE
const escapeLike = (text: string): string => text.replace(/[\\%_]/g, (char) => `\\${char}`);

// То же выражение, что в индексе profiles_search_name_idx
const nameExpr = sql`replace(lower(${profiles.displayName}), 'ё', 'е')`;
const usernameExpr = sql`lower(${profiles.username})`;

function matchOf(query: PeopleQuery): SQL {
  if (query.kind === 'id') return eq(profiles.publicId, query.value);
  if (query.kind === 'username') return sql`${usernameExpr} like ${`${escapeLike(query.value)}%`}`;
  // Каждое слово — часть имени («соколова анна» тоже находит «Анна Соколова»); или начало никнейма
  const words = query.words.map((word) => sql`${nameExpr} like ${`%${escapeLike(word)}%`}`);
  const byName = sql.join(words, sql` and `);
  return sql`((${byName}) or ${usernameExpr} like ${`${escapeLike(query.value.replace(/\s/g, ''))}%`})`;
}

const badCursor = () => new ApiError(400, 'validation_error', 'Некорректный запрос', 'common.badRequest');

export async function searchPeople(db: Db, query: PeopleQuery, cursor: string | undefined, viewerProfileId: string | null): Promise<PeopleSearchPage> {
  const offset = cursor === undefined ? 0 : Number(cursor);
  if (!Number.isInteger(offset) || offset < 0 || offset > MAX_OFFSET) throw badCursor();
  // Сначала точное совпадение никнейма, потом начинающиеся с запроса, потом по алфавиту
  // (Голое число в ORDER BY означало бы номер колонки, поэтому для ID — просто порядок по имени)
  const relevance = query.kind === 'id' ? [] : [sql`case when ${usernameExpr} = ${query.value} then 0 when ${nameExpr} like ${`${escapeLike(query.value)}%`} then 1 else 2 end`];
  const rows = await db
    .select({
      profileId: profiles.id,
      publicId: profiles.publicId,
      displayName: profiles.displayName,
      avatarMediaId: profiles.avatarMediaId,
      username: profiles.username,
      role: accounts.role,
      isGraduate: accounts.isGraduate,
    })
    .from(profiles)
    .innerJoin(accounts, eq(accounts.id, profiles.accountId))
    .where(and(matchOf(query), notBlockedWith(profiles.id, viewerProfileId)))
    .orderBy(...relevance, asc(profiles.displayName), asc(profiles.id))
    .limit(PEOPLE_SEARCH_PAGE_SIZE + 1)
    .offset(offset);
  const page = rows.slice(0, PEOPLE_SEARCH_PAGE_SIZE);
  return {
    people: page.map((row) => ({
      profileId: row.profileId,
      publicId: row.publicId,
      displayName: row.displayName,
      avatarUrl: row.avatarMediaId ? mediaPath(row.avatarMediaId) : null,
      role: row.role,
      isGraduate: row.role === 'student' && row.isGraduate,
      username: row.username,
    })),
    nextCursor: rows.length > PEOPLE_SEARCH_PAGE_SIZE && offset + PEOPLE_SEARCH_PAGE_SIZE <= MAX_OFFSET ? String(offset + PEOPLE_SEARCH_PAGE_SIZE) : null,
  };
}
