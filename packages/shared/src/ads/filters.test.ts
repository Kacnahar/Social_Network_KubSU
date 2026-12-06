import { describe, expect, it } from 'vitest';
import type { AdData } from './ads';
import { adFiltersSchema, countActiveFilters, emptyAdFilters, matchesAdFilters, matchesAdQuery, selectFilterCategory, sortAdsData, type AdFiltersData } from './filters';

const author = { profileId: 'p', displayName: 'Аня', avatarUrl: null, role: 'student' as const, since: '2026-01-01T00:00:00.000Z', adCount: 1 };
let n = 0;
const ad = (patch: Partial<AdData> & Pick<AdData, 'type' | 'details'>): AdData => {
  n += 1;
  return {
    adId: `a${n}`,
    title: `Объявление ${n}`,
    description: '',
    price: null,
    photos: [],
    contact: { phone: null, messengers: [] },
    author,
    createdAt: new Date(Date.UTC(2026, 0, n)).toISOString(),
    updatedAt: new Date(Date.UTC(2026, 0, n)).toISOString(),
    expiresAt: '2027-01-01T00:00:00.000Z',
    canEdit: false,
    mine: false,
    canMessage: true,
    ...patch,
  } as AdData;
};

const headphones = ad({ type: 'item', title: 'Наушники', price: 3000, details: { itemCategory: 'electronics', itemSubcategory: '1', condition: 'new', meetingPlace: null }, photos: [{ mediaId: 'm', url: '/v1/media/m', width: 1, height: 1 }] });
const toys = ad({ type: 'item', title: 'Ёлочные игрушки', price: null, details: { itemCategory: 'home', itemSubcategory: null, condition: 'used', meetingPlace: 'campus' } });
const flat = ad({
  type: 'rent',
  title: 'Квартира',
  price: 25000,
  details: { housingType: 'flat', address: 'ул. Красная, 1', district: 'center', timeToUni: 'm20', term: 'long', rooms: 'r2', area: 45, floor: 3, floors: 9, deposit: null, noDeposit: true, utilities: 'included', audience: 'any', amenities: ['wifi'], pets: 'yes', smoking: 'no' },
});
const tutor = ad({ type: 'service', title: 'Репетитор', price: 600, details: { category: 'study', subcategory: '0', priceUnit: 'hour', formats: ['online'], district: null, experience: 'over3', times: ['evening'], audience: 'all' } });
const barista = ad({
  type: 'job',
  title: 'Бариста',
  description: 'Кофейня у кампуса',
  details: { company: 'Перемена', field: 'food', subfield: '0', salaryFrom: 30000, salaryTo: 50000, salaryUnit: 'month', employment: ['part'], schedule: ['evening'], format: 'office', address: null, district: 'west', experience: 'none', studyFriendly: true, registration: null },
});
const all = [headphones, toys, flat, tutor, barista];
const titles = (filters: Partial<AdFiltersData>, query = '') =>
  all.filter((item) => matchesAdFilters(item, { ...emptyAdFilters(), ...filters }) && matchesAdQuery(item, query)).map((item) => item.title);

describe('фильтры объявлений (общие для сервера и приложения)', () => {
  it('без фильтров подходят все; схема даёт пустые фильтры по умолчанию', () => {
    expect(titles({})).toHaveLength(all.length);
    expect(countActiveFilters(emptyAdFilters())).toBe(0);
    expect(adFiltersSchema.safeParse({ priceFrom: 'abc' }).success).toBe(false);
  });

  it('категория, цена, район, только с фото', () => {
    expect(titles({ category: 'items' })).toEqual(['Наушники', 'Ёлочные игрушки']);
    expect(titles({ priceFrom: '1000', priceTo: '5000' })).toEqual(['Наушники']);
    expect(titles({ districts: ['center', 'west'] })).toEqual(['Квартира', 'Бариста']);
    expect(titles({ withPhoto: true })).toEqual(['Наушники']);
  });

  it('свои фильтры у каждой категории', () => {
    expect(titles({ category: 'items', negotiable: true })).toEqual(['Ёлочные игрушки']);
    expect(titles({ category: 'items', itemKeys: ['electronics|1'] })).toEqual(['Наушники']);
    // «до 30 минут» включает «до 20»
    expect(titles({ category: 'housing', timeToUni: ['m30'], amenities: ['wifi'], pets: true })).toEqual(['Квартира']);
    expect(titles({ category: 'housing', timeToUni: ['m15'] })).toEqual([]);
    expect(titles({ category: 'services', serviceKeys: ['study|0'], serviceAudience: ['girls'] })).toEqual(['Репетитор']);
    expect(titles({ category: 'jobs', salaryFrom: '40000', studyFriendly: true })).toEqual(['Бариста']);
    expect(titles({ category: 'jobs', salaryFrom: '60000' })).toEqual([]);
  });

  it('поиск: все слова, без учёта регистра и «ё», по описанию и компании', () => {
    expect(titles({}, 'елочные')).toEqual(['Ёлочные игрушки']);
    expect(titles({}, 'перемена')).toEqual(['Бариста']);
    expect(titles({}, 'кофейня кампуса')).toEqual(['Бариста']);
    expect(titles({}, 'кофейня наушники')).toEqual([]);
  });

  it('смена категории сбрасывает её фильтры, общие остаются', () => {
    const next = selectFilterCategory({ ...emptyAdFilters(), category: 'items', condition: ['new'], priceTo: '5000' }, 'housing');
    expect([next.category, next.condition, next.priceTo]).toEqual(['housing', [], '5000']);
  });

  it('сортировка по цене: без цены — в конце в обе стороны', () => {
    expect(sortAdsData(all, 'cheap').map((item) => item.title)).toEqual(['Репетитор', 'Наушники', 'Квартира', 'Бариста', 'Ёлочные игрушки']);
    expect(sortAdsData(all, 'expensive').map((item) => item.title)).toEqual(['Бариста', 'Квартира', 'Наушники', 'Репетитор', 'Ёлочные игрушки']);
    expect(sortAdsData(all, 'new')[0]?.title).toBe('Бариста');
  });
});
