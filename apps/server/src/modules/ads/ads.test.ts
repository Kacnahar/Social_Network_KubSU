import sharp from 'sharp';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { adPhotos, ads, mediaFiles } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { purgeUnusedMedia, runMaintenance } from '../../maintenance';
import { createTestContext, type TestContext } from '../../testing';

const ADMIN_EMAIL = 'ads.boss@example.com';
const DAY = 24 * 60 * 60 * 1000;
const photo = () => sharp({ create: { width: 64, height: 48, channels: 3, background: { r: 10, g: 20, b: 30 } } }).jpeg().toBuffer();

type Headers = { authorization: string };
type Person = { headers: Headers; profileId: string };

const item = (patch: Record<string, unknown> = {}) => ({
  type: 'item',
  title: 'Настольная лампа',
  description: 'Тёплый свет',
  price: 700,
  details: { itemCategory: 'home', itemSubcategory: '1', condition: 'used', meetingPlace: 'campus' },
  ...patch,
});
const rent = (photoMediaIds: string[], patch: Record<string, unknown> = {}) => ({
  type: 'rent',
  title: 'Квартира, 2-комн., 45 м²',
  price: 25000,
  photoMediaIds,
  details: {
    housingType: 'flat',
    address: 'ул. Красная, 1',
    district: 'center',
    timeToUni: 'm10',
    term: 'long',
    rooms: 'r2',
    area: 45,
    floor: 3,
    floors: 9,
    deposit: null,
    noDeposit: true,
    utilities: 'included',
    audience: 'any',
    amenities: ['wifi', 'fridge'],
    pets: 'yes',
    smoking: 'no',
  },
  ...patch,
});
const job = (patch: Record<string, unknown> = {}) => ({
  type: 'job',
  title: 'Бариста',
  price: null,
  details: {
    company: 'Кофейня',
    field: 'food',
    subfield: '0',
    salaryFrom: 30000,
    salaryTo: 50000,
    salaryUnit: 'month',
    employment: ['part'],
    schedule: ['evening'],
    format: 'office',
    address: null,
    district: 'west',
    experience: 'none',
    studyFriendly: true,
    registration: null,
  },
  ...patch,
});

describe('объявления', () => {
  let t: TestContext;
  let anna: Person;
  let boris: Person;
  let teacher: Person;
  let admin: Person;
  let guest: Headers;

  const call = (method: 'GET' | 'POST' | 'PUT' | 'DELETE', url: string, headers?: Headers, payload?: object) => t.app.inject({ method, url, headers, payload });
  const ok = async (method: 'GET' | 'POST' | 'PUT' | 'DELETE', url: string, headers: Headers, payload?: object) => {
    const response = await call(method, url, headers, payload);
    expect(response.statusCode, response.body).toBe(200);
    return response.json();
  };
  const person = async (role: 'student' | 'teacher', email: string, name: string): Promise<Person> => {
    const headers = t.authed(await t.registerAs(role, email));
    const saved = await ok('PUT', '/v1/profile', headers, { displayName: name });
    return { headers, profileId: saved.profile.profileId };
  };
  const upload = async (as: Person) => (await ok('POST', '/v1/media?purpose=ad', { ...as.headers, 'content-type': 'image/jpeg' } as Headers, await photo())).mediaId as string;
  const list = async (as: Headers, query = '') => (await ok('GET', `/v1/ads${query}`, as)) as { ads: { adId: string; title: string; canMessage: boolean; canEdit: boolean }[]; total: number; nextOffset: number | null };
  const filters = (value: object) => `filters=${encodeURIComponent(JSON.stringify(value))}`;

  beforeAll(async () => {
    t = await createTestContext({ ADMIN_EMAILS: ADMIN_EMAIL });
    anna = await person('student', 'ads.anna@example.com', 'Анна');
    boris = await person('student', 'ads.boris@example.com', 'Борис');
    teacher = await person('teacher', 'ads.teacher@example.com', 'Елена Викторовна');
    const adminHeaders = t.authed(await t.register(ADMIN_EMAIL));
    admin = { headers: adminHeaders, profileId: (await ok('PUT', '/v1/profile', adminHeaders, { displayName: 'Админ' })).profile.profileId };
    guest = t.authed(await t.registerAs('guest', 'ads.guest@example.com'));
  });

  afterAll(async () => {
    vi.useRealTimers();
    await t.close();
  });

  // Каждый тест — на минуту позже: лимит «10 объявлений в минуту» не переходит из теста в тест
  let clock = Date.now();
  beforeEach(async () => {
    clock += 61_000;
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(clock);
    await t.db.delete(ads);
    for (const who of [anna, boris, teacher]) await ok('PUT', '/v1/profile/privacy', who.headers, { messages: 'all' });
  });

  it('студент и преподаватель публикуют, гость только смотрит', async () => {
    const created = await ok('POST', '/v1/ads', anna.headers, item());
    expect(created).toMatchObject({ type: 'item', title: 'Настольная лампа', price: 700, mine: true, canEdit: true, canMessage: false });
    expect(created.author).toMatchObject({ profileId: anna.profileId, displayName: 'Анна', adCount: 1 });
    await ok('POST', '/v1/ads', teacher.headers, job());

    const seen = await list(guest);
    expect(seen.total).toBe(2);
    // Гостю написать нельзя (нет права на сообщения)
    expect(seen.ads.every((ad) => !ad.canMessage && !ad.canEdit)).toBe(true);
    const denied = await call('POST', '/v1/ads', guest, item());
    expect(denied.statusCode).toBe(403);
  });

  it('гость получает отказ на каждом изменяющем адресе объявлений', async () => {
    const { adId } = await ok('POST', '/v1/ads', anna.headers, item());
    const changing = t.routes.filter((route) => route.url.startsWith('/v1/ads') && !['GET', 'HEAD'].includes(route.method));
    expect(changing.length).toBeGreaterThanOrEqual(4);
    for (const route of changing) {
      const response = await call(route.method as 'POST', route.url.replace(':adId', adId), guest, route.method === 'DELETE' ? undefined : item());
      expect(response.statusCode, `${route.method} ${route.url}`).toBe(403);
    }
    expect((await list(anna.headers)).total).toBe(1);
  });

  it('проверка полей на сервере: обязательные, длина, правила типа', async () => {
    const bad = [
      item({ title: '' }),
      item({ title: 'а'.repeat(81) }),
      item({ description: 'а'.repeat(3001) }),
      item({ price: -1 }),
      item({ details: { itemCategory: 'nope', itemSubcategory: null, condition: null, meetingPlace: null } }),
      rent([]),
      job({ price: 1000 }),
      job({ details: { ...job().details, salaryFrom: null, salaryTo: null } }),
      job({ details: { ...job().details, salaryFrom: 60000, salaryTo: 50000 } }),
      item({ contact: { phone: null, messengers: ['telegram'] } }),
      item({ contact: { phone: '12345', messengers: [] } }),
      { type: 'service', title: 'Репетитор', price: 600, details: { category: 'study', subcategory: '0', priceUnit: null, formats: [], district: null, experience: null, times: [], audience: null } },
    ];
    for (const [index, payload] of bad.entries()) {
      const response = await call('POST', '/v1/ads', (index % 2 ? boris : anna).headers, payload);
      expect(response.statusCode, JSON.stringify(payload)).toBe(400);
    }
    expect((await list(anna.headers)).total).toBe(0);
  });

  it('если автору нельзя написать — без телефона не опубликовать; с телефоном можно, контакт виден', async () => {
    for (const policy of ['nobody', 'friends'] as const) {
      await ok('PUT', '/v1/profile/privacy', anna.headers, { messages: policy });
      const refused = await call('POST', '/v1/ads', anna.headers, item());
      expect(refused.statusCode).toBe(409);
      expect(refused.json().error).toMatchObject({ code: 'ad_contact_required', key: 'ads.contactRequired' });
    }
    const created = await ok('POST', '/v1/ads', anna.headers, item({ contact: { phone: '9001234567', messengers: ['whatsapp', 'telegram'] } }));
    const seen = await ok('GET', `/v1/ads/${created.adId}`, boris.headers);
    expect(seen).toMatchObject({ canMessage: false, contact: { phone: '9001234567', messengers: ['whatsapp', 'telegram'] } });
    // Убрать телефон, пока писать нельзя, тоже не получится
    const edit = await call('PUT', `/v1/ads/${created.adId}`, anna.headers, item());
    expect(edit.statusCode).toBe(409);
    // Разрешила сообщения — можно и без телефона, а Борис видит «Написать»
    await ok('PUT', '/v1/profile/privacy', anna.headers, { messages: 'all' });
    await ok('PUT', `/v1/ads/${created.adId}`, anna.headers, item());
    expect((await ok('GET', `/v1/ads/${created.adId}`, boris.headers)).canMessage).toBe(true);
  });

  it('менять и удалять — только автор или админ; тип не меняется', async () => {
    const { adId } = await ok('POST', '/v1/ads', anna.headers, item());
    expect((await call('PUT', `/v1/ads/${adId}`, boris.headers, item({ title: 'Чужое' }))).statusCode).toBe(403);
    expect((await call('DELETE', `/v1/ads/${adId}`, boris.headers)).statusCode).toBe(403);
    expect((await call('PUT', `/v1/ads/${adId}`, anna.headers, job())).statusCode).toBe(400);
    expect((await ok('PUT', `/v1/ads/${adId}`, anna.headers, item({ title: 'Лампа с абажуром', price: null }))).title).toBe('Лампа с абажуром');
    expect((await ok('GET', `/v1/ads/${adId}`, admin.headers)).canEdit).toBe(true);
    await ok('PUT', `/v1/ads/${adId}`, admin.headers, item({ title: 'Поправил админ' }));
    await ok('DELETE', `/v1/ads/${adId}`, admin.headers);
    expect((await call('GET', `/v1/ads/${adId}`, anna.headers)).statusCode).toBe(404);
  });

  it('фото: порядок сохраняется, убранные и удалённые вместе с объявлением стираются с диска', async () => {
    const [a, b, c] = [await upload(anna), await upload(anna), await upload(anna)];
    const created = await ok('POST', '/v1/ads', anna.headers, rent([b!, a!, c!]));
    expect(created.photos.map((p: { mediaId: string }) => p.mediaId)).toEqual([b, a, c]);
    expect(created.photos[0]).toMatchObject({ url: `/v1/media/${b}`, width: 64, height: 48 });
    // Чужое фото, фото другого назначения и фото, уже прикреплённое к другому объявлению, прикрепить нельзя
    const borisPhoto = await upload(boris);
    expect((await call('POST', '/v1/ads', anna.headers, rent([borisPhoto]))).statusCode).toBe(400);
    const postPhoto = (await ok('POST', '/v1/media?purpose=post', { ...anna.headers, 'content-type': 'image/jpeg' } as Headers, await photo())).mediaId as string;
    expect((await call('POST', '/v1/ads', anna.headers, rent([postPhoto]))).statusCode).toBe(400);
    expect((await call('POST', '/v1/ads', anna.headers, rent([a!]))).statusCode).toBe(400);
    // Админ в чужом объявлении может только убрать или переставить фото автора, а не добавить своё
    const adminPhoto = (await ok('POST', '/v1/media?purpose=ad', { ...admin.headers, 'content-type': 'image/jpeg' } as Headers, await photo())).mediaId as string;
    expect((await call('PUT', `/v1/ads/${created.adId}`, admin.headers, rent([b!, adminPhoto]))).statusCode).toBe(400);

    const files = () => t.media.files.size;
    const before = files();
    await ok('PUT', `/v1/ads/${created.adId}`, anna.headers, rent([c!, b!]));
    expect(files()).toBe(before - 1);
    expect((await t.db.select().from(mediaFiles)).some((m) => m.id === a)).toBe(false);
    expect((await ok('GET', `/v1/ads/${created.adId}`, boris.headers)).photos.map((p: { mediaId: string }) => p.mediaId)).toEqual([c, b]);

    // Уборка неиспользованных фото не трогает фото объявления (а неприкреплённые фото Бориса, поста и админа убирает)
    await purgeUnusedMedia({ db: t.db, media: t.media }, new Date(Date.now() + 2 * DAY));
    expect((await t.db.select().from(adPhotos)).length).toBe(2);
    expect(files()).toBe(before - 4);

    await ok('DELETE', `/v1/ads/${created.adId}`, anna.headers);
    expect((await t.db.select().from(adPhotos)).length).toBe(0);
    expect(files()).toBe(before - 6);
  });

  it('блокировка прячет объявления и запрещает «Написать»', async () => {
    const { adId } = await ok('POST', '/v1/ads', anna.headers, item());
    expect((await ok('GET', `/v1/ads/${adId}`, boris.headers)).canMessage).toBe(true);
    await ok('POST', `/v1/users/${boris.profileId}/block`, anna.headers);
    expect((await list(boris.headers)).total).toBe(0);
    expect((await call('GET', `/v1/ads/${adId}`, boris.headers)).statusCode).toBe(404);
    await ok('DELETE', `/v1/users/${boris.profileId}/block`, anna.headers);
  });

  it('фильтры, поиск, сортировка и подгрузка', async () => {
    await ok('POST', '/v1/ads', anna.headers, item({ title: 'Наушники', price: 3000, details: { itemCategory: 'electronics', itemSubcategory: '1', condition: 'new', meetingPlace: null } }));
    await ok('POST', '/v1/ads', anna.headers, item({ title: 'Ёлочные игрушки', price: null }));
    await ok('POST', '/v1/ads', boris.headers, rent([await upload(boris)]));
    await ok('POST', '/v1/ads', teacher.headers, job());

    const titles = async (query: string) => (await list(boris.headers, `?${query}`)).ads.map((ad) => ad.title);
    expect(await titles(filters({ category: 'items' }))).toHaveLength(2);
    expect(await titles(filters({ category: 'items', condition: ['new'] }))).toEqual(['Наушники']);
    expect(await titles(filters({ category: 'items', negotiable: true }))).toEqual(['Ёлочные игрушки']);
    expect(await titles(filters({ category: 'housing', amenities: ['wifi'], pets: true, timeToUni: ['m15'] }))).toEqual(['Квартира, 2-комн., 45 м²']);
    expect(await titles(filters({ districts: ['west'] }))).toEqual(['Бариста']);
    expect(await titles(filters({ withPhoto: true }))).toEqual(['Квартира, 2-комн., 45 м²']);
    expect(await titles(filters({ category: 'jobs', salaryFrom: '40000', studyFriendly: true }))).toEqual(['Бариста']);
    expect(await titles(`q=${encodeURIComponent('елочные')}`)).toEqual(['Ёлочные игрушки']);
    expect(await titles(`q=${encodeURIComponent('кофейня')}`)).toEqual(['Бариста']);
    // По цене: без цены — в конце; у вакансии — зарплата
    expect(await titles('sort=cheap')).toEqual(['Наушники', 'Квартира, 2-комн., 45 м²', 'Бариста', 'Ёлочные игрушки']);
    expect(await titles('sort=az')).toEqual(['Бариста', 'Ёлочные игрушки', 'Квартира, 2-комн., 45 м²', 'Наушники']);

    const first = await list(boris.headers, '?limit=3');
    expect([first.ads.length, first.total, first.nextOffset]).toEqual([3, 4, 3]);
    const second = await list(boris.headers, '?limit=3&offset=3');
    expect([second.ads.length, second.nextOffset]).toEqual([1, null]);
    // Только число (кнопка «Показать N объявлений»)
    expect(await list(boris.headers, `?limit=0&${filters({ category: 'items' })}`)).toMatchObject({ ads: [], total: 2 });
    // Объявления одного автора
    expect((await list(boris.headers, `?authorId=${anna.profileId}`)).total).toBe(2);
    expect((await call('GET', '/v1/ads?filters=%7Bnope', boris.headers)).statusCode).toBe(400);
  });

  it('удаление аккаунта удаляет его объявления и их фото', async () => {
    const dasha = await person('student', 'ads.dasha@example.com', 'Даша');
    const mediaId = await upload(dasha);
    await ok('POST', '/v1/ads', dasha.headers, rent([mediaId]));
    const before = t.media.files.size;
    await t.deleteAccountOf(dasha.headers.authorization.replace('Bearer ', ''));
    expect(await t.db.select().from(ads)).toEqual([]);
    expect(t.media.files.size).toBe(before - 1);
  });
  it('объявление с характеристиками не по схеме пропускается, а не роняет список', async () => {
    const { adId } = await ok('POST', '/v1/ads', anna.headers, item());
    await ok('POST', '/v1/ads', anna.headers, item({ title: 'Целое' }));
    await t.db.update(ads).set({ details: { itemCategory: 'старое' } }).where(eq(ads.id, adId));
    expect((await list(boris.headers)).ads.map((ad) => ad.title)).toEqual(['Целое']);
  });

  it('избранное, «Мои объявления», просмотры, «написали» и статистика по дням', async () => {
    const { adId } = await ok('POST', '/v1/ads', anna.headers, item());
    // Просмотры: разные люди, раз в день; свои не считаются
    await ok('GET', `/v1/ads/${adId}`, boris.headers);
    await ok('GET', `/v1/ads/${adId}`, boris.headers);
    await ok('GET', `/v1/ads/${adId}`, teacher.headers);
    await ok('GET', `/v1/ads/${adId}`, anna.headers);

    // ♡: сервер помнит, своё в избранное не попадает
    await ok('PUT', `/v1/ads/${adId}/favorite`, boris.headers);
    await ok('PUT', `/v1/ads/${adId}/favorite`, boris.headers);
    await ok('PUT', `/v1/ads/${adId}/favorite`, anna.headers);
    expect((await ok('GET', `/v1/ads/${adId}`, boris.headers)).favorite).toBe(true);
    expect((await ok('GET', `/v1/ads/${adId}`, teacher.headers)).favorite).toBe(false);
    expect((await ok('GET', '/v1/ads/favorites', boris.headers)).ads.map((ad: { adId: string }) => ad.adId)).toEqual([adId]);
    expect((await ok('GET', '/v1/ads/favorites', anna.headers)).total).toBe(0);

    // «Написали»: сообщение автору с карточкой объявления; повтор и пересказ третьему не считаются
    const conversation = (await ok('POST', '/v1/messages/conversations', boris.headers, { profileId: anna.profileId })).conversationId;
    const send = (as: Headers, id: string, text: string) => ok('POST', `/v1/messages/conversations/${id}/messages`, as, { clientId: crypto.randomUUID(), text, share: { type: 'ad', id: adId } });
    const sent = await send(boris.headers, conversation, 'Здравствуйте, ещё продаёте?');
    expect(sent.share).toMatchObject({ type: 'ad', id: adId, available: true, title: 'Настольная лампа', price: 700, adType: 'item' });
    await send(boris.headers, conversation, 'Могу забрать сегодня');
    const toBoris = (await ok('POST', '/v1/messages/conversations', teacher.headers, { profileId: boris.profileId })).conversationId;
    await send(teacher.headers, toBoris, 'Посмотри лампу');

    const stats = await ok('GET', `/v1/ads/${adId}/stats?days=7`, anna.headers);
    expect(stats.totals).toEqual({ views: 2, contacts: 1, favorites: 1 });
    expect(stats.days).toHaveLength(7);
    expect(stats.days.at(-1)).toMatchObject({ views: 2, contacts: 1, favorites: 1 });
    expect((await ok('GET', `/v1/ads/${adId}/stats?days=30`, anna.headers)).days).toHaveLength(30);
    // Только автору; другие периоды не принимаются; кто смотрел — не отдаётся
    expect((await call('GET', `/v1/ads/${adId}/stats`, boris.headers)).statusCode).toBe(404);
    expect((await call('GET', `/v1/ads/${adId}/stats?days=5`, anna.headers)).statusCode).toBe(400);
    expect(JSON.stringify(stats)).not.toContain(boris.profileId);
    for (const url of ['/v1/ads/favorites', '/v1/ads/mine', `/v1/ads/${adId}/stats`]) expect((await call('GET', url, guest)).statusCode, url).toBe(403);

    const mine = await ok('GET', '/v1/ads/mine', anna.headers);
    expect(mine.items).toHaveLength(1);
    expect(mine.items[0].stats).toEqual({ views: 2, contacts: 1, favorites: 1 });

    // Назавтра тот же человек — новый просмотр дня, но не новый человек за всё время
    clock += DAY;
    vi.setSystemTime(clock);
    await ok('GET', `/v1/ads/${adId}`, boris.headers);
    const next = await ok('GET', `/v1/ads/${adId}/stats?days=7`, anna.headers);
    expect(next.totals.views).toBe(2);
    expect(next.days.slice(-2).map((day: { views: number }) => day.views)).toEqual([2, 1]);

    // Убрали из избранного; удалили объявление — карточка в переписке «удалено», статистика ушла вместе с ним
    await ok('DELETE', `/v1/ads/${adId}/favorite`, boris.headers);
    expect((await ok('GET', '/v1/ads/favorites', boris.headers)).total).toBe(0);
    await ok('DELETE', `/v1/ads/${adId}`, anna.headers);
    const messages = (await ok('GET', `/v1/messages/conversations/${conversation}/messages`, boris.headers)).messages as { share: { available: boolean } | null }[];
    expect(messages.every((message) => message.share?.available === false)).toBe(true);
    expect((await call('POST', `/v1/messages/conversations/${conversation}/messages`, boris.headers, { clientId: crypto.randomUUID(), text: 'А?', share: { type: 'ad', id: adId } })).statusCode).toBe(404);
  });

  it('блокировка убирает избранное и прячет карточку; истёкшее пропадает из избранного и из карточки', async () => {
    const { adId } = await ok('POST', '/v1/ads', anna.headers, item());
    await ok('PUT', `/v1/ads/${adId}/favorite`, boris.headers);
    const conversation = (await ok('POST', '/v1/messages/conversations', boris.headers, { profileId: anna.profileId })).conversationId;
    await ok('POST', `/v1/messages/conversations/${conversation}/messages`, boris.headers, { clientId: crypto.randomUUID(), text: 'Ещё продаёте?', share: { type: 'ad', id: adId } });
    const cards = async (as: Headers) => ((await ok('GET', `/v1/messages/conversations/${conversation}/messages`, as)).messages as { share: Record<string, unknown> | null }[]).map((message) => message.share).filter((share) => share?.id === adId);

    // Блокировка: избранное удалено (в статистике автора тоже), карточка у заблокированного пустая, ♡ не поставить
    await ok('POST', `/v1/users/${boris.profileId}/block`, anna.headers);
    expect((await ok('GET', '/v1/ads/favorites', boris.headers)).total).toBe(0);
    expect((await ok('GET', `/v1/ads/${adId}/stats?days=7`, anna.headers)).totals.favorites).toBe(0);
    expect(await cards(boris.headers)).toEqual([{ type: 'ad', id: adId, available: false, adType: null, title: null, price: null, photoUrl: null }]);
    expect((await call('PUT', `/v1/ads/${adId}/favorite`, boris.headers)).statusCode).toBe(404);
    await ok('DELETE', `/v1/users/${boris.profileId}/block`, anna.headers);

    // Срок вышел: из избранного пропало, карточка у других пустая, у автора — видна
    await ok('PUT', `/v1/ads/${adId}/favorite`, boris.headers);
    clock += 31 * DAY;
    vi.setSystemTime(clock);
    expect((await ok('GET', '/v1/ads/favorites', boris.headers)).total).toBe(0);
    expect((await cards(boris.headers))[0]).toMatchObject({ available: false, title: null, price: null, photoUrl: null });
    expect((await cards(anna.headers))[0]).toMatchObject({ available: true, title: 'Настольная лампа' });
  });

  it('срок жизни: через 30 дней скрыто от других, автор видит и продлевает; через 90 — удаляется', async () => {
    const { adId } = await ok('POST', '/v1/ads', anna.headers, item());
    vi.setSystemTime((clock += 31 * DAY));
    expect((await list(boris.headers)).total).toBe(0);
    expect((await call('GET', `/v1/ads/${adId}`, boris.headers)).statusCode).toBe(404);
    expect((await ok('GET', `/v1/ads/${adId}`, anna.headers)).mine).toBe(true);
    expect((await call('POST', `/v1/ads/${adId}/renew`, boris.headers)).statusCode).toBe(404);
    await ok('POST', `/v1/ads/${adId}/renew`, anna.headers);
    expect((await list(boris.headers)).total).toBe(1);

    vi.setSystemTime((clock += 91 * DAY));
    await runMaintenance({ db: t.db, media: t.media }, new Date());
    expect(await t.db.select().from(ads)).toEqual([]);
  });

});
