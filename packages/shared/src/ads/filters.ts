import { z } from 'zod';
import { serviceAsksAudience, type AdData, type AdSortId, type JobDetailsData, type RentDetailsData, type ServiceDetailsData, type ItemDetailsData } from './ads';

// Фильтры, поиск и сортировка «Объявлений». Одни правила для сервера (он отбирает объявления) и приложения
// (окно «Фильтры» хранит то же состояние). Числа — строками, как их набирает человек: «» — фильтр не задан.

export const FILTER_CATEGORY_IDS = ['items', 'housing', 'services', 'jobs'] as const;
export type FilterCategoryId = (typeof FILTER_CATEGORY_IDS)[number];

const numberText = z
  .string()
  .regex(/^\d{0,9}$/)
  .default('');
const list = <T extends readonly [string, ...string[]]>(values: T) => z.array(z.enum(values)).max(values.length).default([]);
// «категория|подкатегория»: «books|1», «other|»
const keys = z
  .array(z.string().regex(/^[a-z]{1,20}\|\d{0,2}$/))
  .max(100)
  .default([]);

export const adFiltersSchema = z.object({
  category: z.enum(FILTER_CATEGORY_IDS).nullable().default(null),
  // Общие
  priceFrom: numberText,
  priceTo: numberText,
  districts: list(['west', 'center', 'prikuban', 'karasun', 'adygea', 'berezovsky', 'elizavetinsky', 'kalininsky', 'pashkovsky', 'starokorsunsky', 'dinskoy', 'skip']),
  withPhoto: z.boolean().default(false),
  // Вещи
  itemKeys: keys,
  condition: list(['new', 'used']),
  negotiable: z.boolean().default(false),
  // Жильё
  housingType: list(['flat', 'room', 'bed', 'house']),
  term: list(['long', 'daily', 'semester']),
  rooms: list(['studio', 'r1', 'r2', 'r3', 'r4plus']),
  areaFrom: numberText,
  areaTo: numberText,
  audience: list(['one', 'roommate', 'girls', 'boys', 'any']),
  utilitiesIncluded: z.boolean().default(false),
  amenities: list(['furniture', 'wifi', 'washer', 'fridge', 'ac']),
  pets: z.boolean().default(false),
  timeToUni: list(['m15', 'm30', 'm60']),
  // Услуги
  serviceKeys: keys,
  serviceFormats: list(['online', 'home', 'visit', 'campus']),
  serviceAudience: list(['boys', 'girls', 'all']),
  serviceExperience: list(['under1', 'y1to3', 'over3']),
  serviceTimes: list(['weekdays', 'weekend', 'day', 'evening', 'agree']),
  // Вакансии
  jobKeys: keys,
  employment: list(['full', 'part', 'side', 'intern', 'once']),
  schedule: list(['weekdays', 'weekend', 'day', 'evening', 'night', 'flexible']),
  workFormat: list(['office', 'remote', 'hybrid']),
  jobExperience: list(['none', 'under1', 'y1to3', 'over3']),
  studyFriendly: z.boolean().default(false),
  salaryFrom: numberText,
});
export type AdFiltersData = z.output<typeof adFiltersSchema>;

export const emptyAdFilters = (): AdFiltersData => adFiltersSchema.parse({});

// Время до университета в фильтре: «до 15 минут» — это вариант формы «до 10»; «до 30» — до 10 и 10–20; «до 60» — ещё и 20–40
const TIME_ALLOWED: Record<AdFiltersData['timeToUni'][number], readonly string[]> = { m15: ['m10'], m30: ['m10', 'm20'], m60: ['m10', 'm20', 'm40'] };

const TYPE_CATEGORY: Record<AdData['type'], FilterCategoryId> = { item: 'items', rent: 'housing', service: 'services', job: 'jobs' };
export const filterCategoryOfType = (type: AdData['type']): FilterCategoryId => TYPE_CATEGORY[type];

export const groupKey = (category: string, sub: string | null | undefined): string => `${category}|${sub ?? ''}`;
export const keyCategory = (key: string): string => key.split('|')[0] ?? '';
// Спрашивать «Для кого» имеет смысл, если среди выбранных категорий услуг есть учёба или красота
export const asksAudienceIn = (keys: readonly string[]): boolean => keys.some((key) => serviceAsksAudience(keyCategory(key)));

const num = (text: string): number | null => (text.trim() === '' ? null : Number(text));
const has = (items: readonly unknown[]) => items.length > 0;

// Сколько фильтров включено (число на кнопке «Фильтры»): категория — один, цена от–до — один и т. д.
export function countActiveFilters(f: AdFiltersData): number {
  const flags = [
    f.category !== null,
    f.priceFrom !== '' || f.priceTo !== '',
    has(f.districts),
    f.withPhoto,
    has(f.itemKeys),
    has(f.condition),
    f.negotiable,
    has(f.housingType),
    has(f.term),
    has(f.rooms),
    f.areaFrom !== '' || f.areaTo !== '',
    has(f.audience),
    f.utilitiesIncluded,
    has(f.amenities),
    f.pets,
    has(f.timeToUni),
    has(f.serviceKeys),
    has(f.serviceFormats),
    has(f.serviceAudience),
    has(f.serviceExperience),
    has(f.serviceTimes),
    has(f.jobKeys),
    has(f.employment),
    has(f.schedule),
    has(f.workFormat),
    has(f.jobExperience),
    f.studyFriendly,
    f.salaryFrom !== '',
  ];
  return flags.filter(Boolean).length;
}

// Нажали на плитку категории: выбор переключается, фильтры прошлой категории сбрасываются; общие остаются
export function selectFilterCategory(filters: AdFiltersData, category: FilterCategoryId): AdFiltersData {
  const { priceFrom, priceTo, districts, withPhoto } = filters;
  return { ...emptyAdFilters(), priceFrom, priceTo, districts, withPhoto, category: filters.category === category ? null : category };
}

// Район объявления — из характеристик (у вещей района нет)
export function adDistrict(ad: AdData): string | null {
  if (ad.type === 'item') return null;
  return (ad.details as RentDetailsData | ServiceDetailsData | JobDetailsData).district ?? null;
}

// Цена для фильтра и сортировки: у вакансии — зарплата (верхняя граница, а если её нет — нижняя)
export function adComparablePrice(ad: AdData): number | null {
  if (ad.type === 'job') {
    const job = ad.details as JobDetailsData;
    return job.salaryTo ?? job.salaryFrom;
  }
  return ad.price;
}

function matchesCommon(ad: AdData, f: AdFiltersData): boolean {
  const from = num(f.priceFrom);
  const to = num(f.priceTo);
  if (from !== null || to !== null) {
    const price = adComparablePrice(ad);
    if (price === null) return false;
    if (from !== null && price < from) return false;
    if (to !== null && price > to) return false;
  }
  if (has(f.districts)) {
    const own = adDistrict(ad);
    if (own === null || !(f.districts as string[]).includes(own)) return false;
  }
  if (f.withPhoto && ad.photos.length === 0) return false;
  return true;
}

function matchesItems(ad: AdData, f: AdFiltersData): boolean {
  const item = ad.details as ItemDetailsData;
  if (has(f.itemKeys) && !f.itemKeys.includes(groupKey(item.itemCategory, item.itemSubcategory))) return false;
  if (has(f.condition) && (item.condition === null || !f.condition.includes(item.condition))) return false;
  if (f.negotiable && ad.price !== null) return false;
  return true;
}

function matchesHousing(ad: AdData, f: AdFiltersData): boolean {
  const rent = ad.details as RentDetailsData;
  if (has(f.term) && !f.term.includes(rent.term)) return false;
  if (has(f.housingType) && !f.housingType.includes(rent.housingType)) return false;
  if (has(f.rooms) && (rent.rooms === null || !f.rooms.includes(rent.rooms))) return false;
  const areaFrom = num(f.areaFrom);
  const areaTo = num(f.areaTo);
  if (areaFrom !== null || areaTo !== null) {
    if (rent.area === null) return false;
    if (areaFrom !== null && rent.area < areaFrom) return false;
    if (areaTo !== null && rent.area > areaTo) return false;
  }
  if (has(f.audience) && (rent.audience === null || !f.audience.includes(rent.audience))) return false;
  if (f.utilitiesIncluded && rent.utilities !== 'included') return false;
  if (!f.amenities.every((item) => rent.amenities.includes(item))) return false;
  if (f.pets && rent.pets !== 'yes') return false;
  if (has(f.timeToUni)) {
    // Несколько вариантов «до 15 / 30 / 60 минут» — подходит всё, что входит хотя бы в один
    const allowed = f.timeToUni.flatMap((item) => TIME_ALLOWED[item]);
    if (rent.timeToUni === null || !allowed.includes(rent.timeToUni)) return false;
  }
  return true;
}

function matchesServices(ad: AdData, f: AdFiltersData): boolean {
  const service = ad.details as ServiceDetailsData;
  if (has(f.serviceKeys) && !f.serviceKeys.includes(groupKey(service.category, service.subcategory))) return false;
  if (has(f.serviceFormats) && !f.serviceFormats.some((item) => service.formats.includes(item))) return false;
  // «Для кого» учитываем только когда выбраны учёба или красота; объявления «для всех» подходят любому выбору
  if (has(f.serviceAudience) && asksAudienceIn(f.serviceKeys) && (service.audience === null || (!f.serviceAudience.includes(service.audience) && service.audience !== 'all'))) return false;
  if (has(f.serviceExperience) && (service.experience === null || !f.serviceExperience.includes(service.experience))) return false;
  if (has(f.serviceTimes) && !f.serviceTimes.some((item) => service.times.includes(item))) return false;
  return true;
}

function matchesJobs(ad: AdData, f: AdFiltersData): boolean {
  const job = ad.details as JobDetailsData;
  if (has(f.jobKeys) && !f.jobKeys.includes(groupKey(job.field, job.subfield))) return false;
  if (has(f.employment) && !f.employment.some((item) => job.employment.includes(item))) return false;
  if (has(f.schedule) && !f.schedule.some((item) => job.schedule.includes(item))) return false;
  if (has(f.workFormat) && (job.format === null || !f.workFormat.includes(job.format))) return false;
  if (has(f.jobExperience) && (job.experience === null || !f.jobExperience.includes(job.experience))) return false;
  if (f.studyFriendly && !job.studyFriendly) return false;
  const salaryFrom = num(f.salaryFrom);
  if (salaryFrom !== null) {
    const top = job.salaryTo ?? job.salaryFrom;
    if (top === null || top < salaryFrom) return false;
  }
  return true;
}

export function matchesAdFilters(ad: AdData, f: AdFiltersData): boolean {
  const own = TYPE_CATEGORY[ad.type];
  if (f.category !== null && own !== f.category) return false;
  if (!matchesCommon(ad, f)) return false;
  if (own === 'items') return matchesItems(ad, f);
  if (own === 'housing') return matchesHousing(ad, f);
  if (own === 'services') return matchesServices(ad, f);
  return matchesJobs(ad, f);
}

// Поиск: каждое слово должно встретиться в названии, описании или компании (без учёта регистра и «ё»)
const fold = (text: string) => text.toLowerCase().replace(/ё/g, 'е');
export function matchesAdQuery(ad: AdData, query: string): boolean {
  const words = fold(query).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const company = ad.type === 'job' ? (ad.details as JobDetailsData).company : '';
  const text = fold(`${ad.title} ${ad.description} ${company}`);
  return words.every((word) => text.includes(word));
}

// Объявления без цены (вакансии без зарплаты, «договорная») при сортировке по цене идут в конце в любую сторону
export function sortAdsData<T extends AdData>(ads: readonly T[], sort: AdSortId): T[] {
  const byDate = (a: T, b: T) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || (a.adId < b.adId ? 1 : -1);
  const byTitle = (a: T, b: T) => a.title.localeCompare(b.title, 'ru') || byDate(a, b);
  const byPrice = (direction: 1 | -1) => (a: T, b: T) => {
    const pa = adComparablePrice(a);
    const pb = adComparablePrice(b);
    if (pa === null && pb === null) return byDate(a, b);
    if (pa === null) return 1;
    if (pb === null) return -1;
    return (pa - pb) * direction || byDate(a, b);
  };
  const compare =
    sort === 'old' ? (a: T, b: T) => -byDate(a, b) : sort === 'cheap' ? byPrice(1) : sort === 'expensive' ? byPrice(-1) : sort === 'az' ? byTitle : sort === 'za' ? (a: T, b: T) => -byTitle(a, b) : byDate;
  return [...ads].sort(compare);
}
