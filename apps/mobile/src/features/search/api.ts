// Поиск людей: запрос к серверу
import { peopleSearchPageSchema, type PeopleSearchPage } from '@app/shared';
import { request } from '../../lib/api';

export const searchPeople = (token: string, q: string, cursor?: string | null): Promise<PeopleSearchPage> =>
  request(`/people/search?q=${encodeURIComponent(q)}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, peopleSearchPageSchema, { token });
