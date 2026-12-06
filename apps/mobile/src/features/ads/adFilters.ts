// Фильтры раздела «Объявления» (окно «Фильтры»): общие для всех и свои у каждой категории.
// Чистая логика без экрана: состояние фильтров и подсчёт активных. Сами фильтры применяет сервер
// (те же правила — packages/shared/src/ads/filters.ts). Варианты берём из форм объявлений.
import type { AdCategory } from './ads';
import type { Amenity, Audience, DistrictChoice, HousingType, RentTermChoice, RoomsCount } from './rent';
import type { Employment, JobExperience, JobSchedule, WorkFormat } from './job';
import type { ItemCondition } from './sell';
import type { Experience, ServiceAudience, ServiceFormat, TimeSlot } from './service';
import { asksAudience } from './service';
import { t } from '../../i18n';

export type FilterCategory = 'items' | 'housing' | 'services' | 'jobs';
export type TimeToUniFilter = 'm15' | 'm30' | 'm60';

export const FILTER_CATEGORIES: readonly { value: FilterCategory; label: string }[] = [
  { value: 'items', get label() { return t('ads.filters.things'); } },
  { value: 'housing', get label() { return t('ads.filters.housing'); } },
  { value: 'services', get label() { return t('ads.sections.services.label'); } },
  { value: 'jobs', get label() { return t('ads.sections.jobs.label'); } },
];

// Время до университета в фильтре: «до 15 минут» — это варианты формы «до 10»; «до 30» — до 10 и 10–20; «до 60» — ещё и 20–40
export const TIME_TO_UNI_FILTERS: readonly { value: TimeToUniFilter; label: string }[] = [
  { value: 'm15', get label() { return t('ads.filters.timeToUni.m15'); } },
  { value: 'm30', get label() { return t('ads.filters.timeToUni.m30'); } },
  { value: 'm60', get label() { return t('ads.filters.timeToUni.m60'); } },
];
const TIME_ALLOWED: Record<TimeToUniFilter, readonly string[]> = { m15: ['m10'], m30: ['m10', 'm20'], m60: ['m10', 'm20', 'm40'] };

export type AdFilters = {
  category: FilterCategory | null;
  // Общие
  priceFrom: string;
  priceTo: string;
  districts: DistrictChoice[];
  withPhoto: boolean;
  // Вещи: itemKeys — выбранные категории и подкатегории вида «категория|подкатегория» (см. groupKey)
  itemKeys: string[];
  condition: ItemCondition[];
  negotiable: boolean;
  // Жильё
  housingType: HousingType[];
  term: RentTermChoice[];
  rooms: RoomsCount[];
  areaFrom: string;
  areaTo: string;
  audience: Audience[];
  utilitiesIncluded: boolean;
  amenities: Amenity[];
  pets: boolean;
  timeToUni: TimeToUniFilter[];
  // Услуги
  serviceKeys: string[];
  serviceFormats: ServiceFormat[];
  serviceAudience: Exclude<ServiceAudience, 'skip'>[];
  serviceExperience: Exclude<Experience, 'skip'>[];
  serviceTimes: Exclude<TimeSlot, 'skip'>[];
  // Вакансии
  jobKeys: string[];
  employment: Employment[];
  schedule: Exclude<JobSchedule, 'skip'>[];
  workFormat: WorkFormat[];
  jobExperience: JobExperience[];
  studyFriendly: boolean;
  salaryFrom: string;
};

export const emptyFilters = (): AdFilters => ({
  category: null,
  priceFrom: '',
  priceTo: '',
  districts: [],
  withPhoto: false,
  itemKeys: [],
  condition: [],
  negotiable: false,
  housingType: [],
  term: [],
  rooms: [],
  areaFrom: '',
  areaTo: '',
  audience: [],
  utilitiesIncluded: false,
  amenities: [],
  pets: false,
  timeToUni: [],
  serviceKeys: [],
  serviceFormats: [],
  serviceAudience: [],
  serviceExperience: [],
  serviceTimes: [],
  jobKeys: [],
  employment: [],
  schedule: [],
  workFormat: [],
  jobExperience: [],
  studyFriendly: false,
  salaryFrom: '',
});

// Нажали на плитку категории: выбор переключается, а фильтры прошлой категории сбрасываются; общие остаются
export function selectCategory(filters: AdFilters, category: FilterCategory): AdFilters {
  const { priceFrom, priceTo, districts, withPhoto } = filters;
  return { ...emptyFilters(), priceFrom, priceTo, districts, withPhoto, category: filters.category === category ? null : category };
}

// Из категории, пришедшей из каталога или кнопки «Продать», — в категорию фильтра
export const filterCategoryOf = (category: AdCategory | null): FilterCategory | null =>
  category === 'buy' || category === 'sell' ? 'items' : category === 'rent' ? 'housing' : category === 'services' ? 'services' : category === 'jobs' ? 'jobs' : null;

// Какую форму открыть по «+» при выбранной категории (без категории — выбор плиток)
export const newAdCategoryOf = (category: FilterCategory | null): AdCategory | null => (category === 'items' ? 'sell' : category === 'housing' ? 'rent' : category === 'services' ? 'services' : category === 'jobs' ? 'jobs' : null);

// Ключ выбранного пункта списка «категория → подкатегория»: «study|0»; у категории без подкатегорий — «other|»
export const groupKey = (category: string, sub: string | null | undefined): string => `${category}|${sub ?? ''}`;
export const keyCategory = (key: string): string => key.split('|')[0] ?? '';

const has = (list: readonly unknown[]) => list.length > 0;

// Сколько фильтров включено (для числа на кнопке «Фильтр»): категория — один, цена от–до — один и т. д.
export function countActive(f: AdFilters): number {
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

// Спрашивать «Для кого» имеет смысл, если среди выбранных категорий услуг есть учёба или красота
export const asksAudienceIn = (keys: readonly string[]): boolean => keys.some((key) => asksAudience(keyCategory(key)));

// «Показать 5 объявлений», «Показать 1 объявление»
export function showCountText(count: number): string {
  return t('ads.filters.showCount', { count });
}

// Что написать на закрытой строке фильтра: «Учёба, Красота» или «Выбрано: 5», если вариантов много
export function multiSummary(labels: readonly string[], count: number = labels.length): string | null {
  if (labels.length === 0) return null;
  return labels.length <= 2 ? labels.join(', ') : t('ads.filters.selected', { count });
}

export type FilterGroup = { value: string; label: string; subs: readonly { value: string; label: string }[] };

// Листья группы: у раздела с пунктами это его пункты, у раздела без пунктов («Другое») — он сам
export const groupLeaves = (group: FilterGroup): string[] => (group.subs.length > 0 ? group.subs.map((sub) => groupKey(group.value, sub.value)) : [groupKey(group.value, '')]);

export type GroupState = 'on' | 'off' | 'partial';
export function groupState(group: FilterGroup, keys: readonly string[]): GroupState {
  const leaves = groupLeaves(group);
  const picked = leaves.filter((leaf) => keys.includes(leaf)).length;
  return picked === 0 ? 'off' : picked === leaves.length ? 'on' : 'partial';
}

// Нажали на квадратик раздела: выбраны все пункты — снимаем их, иначе выбираем все
export function toggleGroup(group: FilterGroup, keys: readonly string[]): string[] {
  const leaves = groupLeaves(group);
  return groupState(group, keys) === 'on' ? keys.filter((key) => !leaves.includes(key)) : [...keys.filter((key) => !leaves.includes(key)), ...leaves];
}

export function toggleLeaf(key: string, keys: readonly string[]): string[] {
  return keys.includes(key) ? keys.filter((item) => item !== key) : [...keys, key];
}

// Подпись выбранного для закрытой строки: раздел целиком — его название, часть раздела — названия пунктов
export function groupSummary(groups: readonly FilterGroup[], keys: readonly string[]): string | null {
  const names: string[] = [];
  let count = 0;
  for (const group of groups) {
    const state = groupState(group, keys);
    if (state === 'off') continue;
    const leaves = groupLeaves(group).filter((leaf) => keys.includes(leaf));
    count += leaves.length;
    if (state === 'on') names.push(group.label);
    else for (const leaf of leaves) names.push(group.subs.find((sub) => groupKey(group.value, sub.value) === leaf)?.label ?? group.label);
  }
  return multiSummary(names, count);
}
