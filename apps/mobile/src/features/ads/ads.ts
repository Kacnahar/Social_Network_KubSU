// Каталог: объявления (вещи, жильё, услуги, вакансии). Объявления приходят с сервера (/v1/ads, см. api.ts);
// здесь — вид объявления на экране, подписи, цена на карточке. Книги из каталога скрыты.

import type { Messenger } from './contact';
import type { JobDetails } from './job';
import { formatSalary } from './job';
import type { RentDetails } from './rent';
import type { ServiceDetails } from './service';
import { formatServicePrice } from './service';
import type { ItemCategory, ItemCondition, MeetingPlace } from './sell';
import { t } from '../../i18n';

export type AdSection = 'ads' | 'books' | 'services' | 'jobs';
export type AdKind = 'buy' | 'sell' | 'rent' | 'give' | 'swap';
export type RentTerm = 'monthly' | 'daily';

export const AD_SECTIONS: readonly { value: AdSection; label: string; caption: string; newTitle: string }[] = [
  {
    value: 'ads',
    get label() { return t('ads.sections.ads.label'); },
    get caption() { return t('ads.sections.ads.caption'); },
    get newTitle() { return t('ads.sections.ads.newTitle'); },
  },
  {
    value: 'books',
    get label() { return t('ads.sections.books.label'); },
    get caption() { return t('ads.sections.books.caption'); },
    get newTitle() { return t('ads.sections.books.newTitle'); },
  },
  {
    value: 'services',
    get label() { return t('ads.sections.services.label'); },
    get caption() { return t('ads.sections.services.caption'); },
    get newTitle() { return t('ads.sections.services.newTitle'); },
  },
  {
    value: 'jobs',
    get label() { return t('ads.sections.jobs.label'); },
    get caption() { return t('ads.sections.jobs.caption'); },
    get newTitle() { return t('ads.sections.jobs.newTitle'); },
  },
];

export const SECTION_LABEL: Record<AdSection, string> = {
  get ads() { return t('ads.sections.ads.label'); },
  get books() { return t('ads.sections.books.label'); },
  get services() { return t('ads.sections.services.label'); },
  get jobs() { return t('ads.sections.jobs.label'); },
};

export const KIND_LABEL: Record<AdKind, string> = {
  get buy() { return t('ads.kinds.buy'); },
  get sell() { return t('ads.kinds.sell'); },
  get rent() { return t('ads.kinds.rent'); },
  get give() { return t('ads.kinds.give'); },
  get swap() { return t('ads.kinds.swap'); },
};

// Типы внутри раздела: они же чипы-фильтры в списке и выбор типа в форме. У услуг и вакансий типов нет
export const SECTION_KINDS: Record<AdSection, readonly AdKind[]> = {
  ads: ['buy', 'sell', 'rent'],
  books: ['sell', 'give', 'swap'],
  services: [],
  jobs: [],
};

export const kindOptions = (section: AdSection): { value: AdKind; label: string }[] =>
  SECTION_KINDS[section].map((value) => ({ value, label: KIND_LABEL[value] }));

export const isSection = (value: unknown): value is AdSection => value === 'ads' || value === 'books' || value === 'services' || value === 'jobs';

export const RENT_TERMS: readonly { value: RentTerm; label: string }[] = [
  { value: 'monthly', get label() { return t('ads.rentTerms.monthly'); } },
  { value: 'daily', get label() { return t('ads.rentTerms.daily'); } },
];

export const AD_TITLE_MAX = 80;
export const AD_DESCRIPTION_MAX = 1000;
export const AD_DISTRICT_MAX = 60;
export const AD_PHOTOS_MAX = 10;
export const AD_PRICE_MAX = 100_000_000;

export type Ad = {
  adId: string;
  section: AdSection;
  // null — у раздела типов нет
  kind: AdKind | null;
  title: string;
  description: string;
  // null — цена договорная
  price: number | null;
  // Только аренда жилья: район и срок
  district: string | null;
  rentTerm: RentTerm | null;
  // Адреса фото по порядку (первое — обложка); без фото — плашка с иконкой раздела
  photos: string[];
  // Номера фото на сервере в том же порядке (нужны, чтобы при правке оставить старые фото без повторной загрузки)
  photoIds?: string[];
  // since — когда человек в приложении, adCount — сколько у него активных объявлений (страница объявления)
  author: { profileId: string | null; displayName: string; avatarUrl: string | null; since?: string; adCount?: number };
  createdAt: string;
  // До какого времени объявление видно всем (30 дней; автор может продлить)
  expiresAt?: string;
  // Моё объявление; можно менять (автор или админ); можно написать автору в личные сообщения
  mine?: boolean;
  canEdit?: boolean;
  canMessage?: boolean;
  // Смотрящий добавил в избранное (♡)
  favorite?: boolean;
  // Только «Продать вещь»: категория вещи и её состояние
  itemCategory?: ItemCategory | null;
  itemSubcategory?: string | null;
  condition?: ItemCondition | null;
  meetingPlace?: MeetingPlace | null;
  // Только «Сдать жильё»: тип, срок, комнаты, площадь, этаж, залог, удобства и т. д.
  rentDetails?: RentDetails | null;
  // Только «Предложить услугу»: категория, единица цены, формат, район, опыт, когда удобно
  serviceDetails?: ServiceDetails | null;
  // Только «Разместить вакансию»: компания, сфера, зарплата от–до, занятость, график, формат, адрес и т. д.
  jobDetails?: JobDetails | null;
  // Телефон для связи «+7 (900) 123-45-67» (необязательный), пометка «Торг»/«Обмен» у вещи
  phone?: string | null;
  // Мессенджеры, которые есть на этом номере (WhatsApp, Telegram, MAX)
  messengers?: Messenger[];
  trade?: 'bargain' | 'swap' | null;
};

// Категории раздела «Объявления» (чипы): типы объявлений, а «Услуги» и «Вакансии» стали категориями внутри него.
// Книги из каталога скрыты, их данные и код остались.
export type AdCategory = 'buy' | 'sell' | 'rent' | 'services' | 'jobs';

export const AD_CATEGORIES: readonly { value: AdCategory; label: string; section: AdSection; kind: AdKind | null }[] = [
  { value: 'buy', get label() { return t('ads.kinds.buy'); }, section: 'ads', kind: 'buy' },
  { value: 'sell', get label() { return t('ads.kinds.sell'); }, section: 'ads', kind: 'sell' },
  { value: 'rent', get label() { return t('ads.kinds.rent'); }, section: 'ads', kind: 'rent' },
  { value: 'services', get label() { return t('ads.sections.services.label'); }, section: 'services', kind: null },
  { value: 'jobs', get label() { return t('ads.sections.jobs.label'); }, section: 'jobs', kind: null },
];

// Заголовки форм «Новое объявление» по категориям
export const NEW_AD_TITLE: Record<AdCategory, string> = {
  get buy() { return t('ads.newTitle.buy'); },
  get sell() { return t('ads.newTitle.sell'); },
  get rent() { return t('ads.newTitle.rent'); },
  get services() { return t('ads.newTitle.services'); },
  get jobs() { return t('ads.newTitle.jobs'); },
};

export const isCategory = (value: unknown): value is AdCategory => AD_CATEGORIES.some((item) => item.value === value);

export const categoryOfAd = (ad: Pick<Ad, 'section' | 'kind'>): AdCategory | null =>
  ad.section === 'ads' ? (ad.kind === 'buy' || ad.kind === 'sell' || ad.kind === 'rent' ? ad.kind : null) : ad.section === 'services' || ad.section === 'jobs' ? ad.section : null;

// Список «Объявлений»: выбранная категория (null — все) и поиск; книги сюда не попадают
export function filterByCategory(ads: readonly Ad[], category: AdCategory | null, query: string): Ad[] {
  return filterAds(ads, null, null, query).filter((ad) => {
    const own = categoryOfAd(ad);
    return own !== null && (category === null || own === category);
  });
}

// Фильтр экрана «Объявления» (всплывающее меню): «Вещи» — это Куплю и Продать вместе, «Жильё» — аренда
export type AdFilter = 'all' | 'things' | 'housing' | 'services' | 'jobs';

export const AD_FILTERS: readonly { value: AdFilter; label: string }[] = [
  { value: 'all', get label() { return t('ads.filters.all'); } },
  { value: 'things', get label() { return t('ads.filters.things'); } },
  { value: 'housing', get label() { return t('ads.filters.housing'); } },
  { value: 'services', get label() { return t('ads.sections.services.label'); } },
  { value: 'jobs', get label() { return t('ads.sections.jobs.label'); } },
];

export const isAdFilter = (value: unknown): value is AdFilter => AD_FILTERS.some((item) => item.value === value);

// Из категории (чип, быстрая кнопка) — в фильтр экрана
export const filterOfCategory = (category: AdCategory | null): AdFilter =>
  category === 'buy' || category === 'sell' ? 'things' : category === 'rent' ? 'housing' : category ?? 'all';

// Какую форму открыть по «+», когда выбран фильтр (у «Все» выбор плиток)
export const categoryOfFilter = (filter: AdFilter): AdCategory | null =>
  filter === 'things' ? 'sell' : filter === 'housing' ? 'rent' : filter === 'services' || filter === 'jobs' ? filter : null;

export function filterByAdFilter(ads: readonly Ad[], filter: AdFilter, query: string): Ad[] {
  return filterByCategory(ads, null, query).filter((ad) => {
    const own = categoryOfAd(ad);
    if (filter === 'all') return true;
    if (filter === 'things') return own === 'buy' || own === 'sell';
    if (filter === 'housing') return own === 'rent';
    return own === filter;
  });
}

// Сортировка экрана «Объявления» (меню «Сортировать»)
export type AdSort = 'new' | 'old' | 'cheap' | 'expensive' | 'az' | 'za';
export const DEFAULT_AD_SORT: AdSort = 'new';

export const AD_SORTS: readonly { value: AdSort; label: string }[] = [
  { value: 'new', get label() { return t('ads.sorts.new'); } },
  { value: 'old', get label() { return t('ads.sorts.old'); } },
  { value: 'cheap', get label() { return t('ads.sorts.cheap'); } },
  { value: 'expensive', get label() { return t('ads.sorts.expensive'); } },
  { value: 'az', get label() { return t('ads.sorts.az'); } },
  { value: 'za', get label() { return t('ads.sorts.za'); } },
];

// Объявления без цены (вакансии, «договорная») при сортировке по цене идут в конце в любую сторону
export function sortAds(ads: readonly Ad[], sort: AdSort): Ad[] {
  const byDate = (a: Ad, b: Ad) => Date.parse(b.createdAt) - Date.parse(a.createdAt);
  const byTitle = (a: Ad, b: Ad) => a.title.localeCompare(b.title, 'ru');
  const byPrice = (direction: 1 | -1) => (a: Ad, b: Ad) => {
    if (a.price === null && b.price === null) return byDate(a, b);
    if (a.price === null) return 1;
    if (b.price === null) return -1;
    return (a.price - b.price) * direction || byDate(a, b);
  };
  const compare =
    sort === 'old' ? (a: Ad, b: Ad) => -byDate(a, b) : sort === 'cheap' ? byPrice(1) : sort === 'expensive' ? byPrice(-1) : sort === 'az' ? byTitle : sort === 'za' ? (a: Ad, b: Ad) => -byTitle(a, b) : byDate;
  return [...ads].sort(compare);
}

// Цена на карточке: «Вакансия» или «Услуга», если цены нет
export function cardPrice(ad: Pick<Ad, 'price' | 'kind' | 'rentTerm' | 'section' | 'serviceDetails' | 'jobDetails'>): string {
  // Вакансия из формы: зарплата «от–до» с единицей или «По договорённости»
  if (ad.section === 'jobs' && ad.jobDetails) {
    return formatSalary(ad.jobDetails.salaryFrom, ad.jobDetails.salaryTo, ad.jobDetails.salaryUnit) ?? t('ads.price.byAgreement');
  }
  if (ad.price === null && ad.section === 'jobs') return t('ads.price.vacancy');
  // Услуга из формы без цены — «Договорная»; у старых тестовых услуг без данных формы — просто «Услуга»
  if (ad.price === null && ad.section === 'services') return ad.serviceDetails ? t('ads.price.negotiable') : t('ads.price.service');
  return formatAdPrice(ad);
}

// Фильтр списка: раздел (null — все), тип (null — все) и поиск по названию и описанию
export function filterAds(ads: readonly Ad[], section: AdSection | null, kind: AdKind | null, query: string): Ad[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return ads.filter((ad) => {
    if (section && ad.section !== section) return false;
    if (kind && ad.kind !== kind) return false;
    const text = `${ad.title} ${ad.description} ${ad.district ?? ''}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

// Тип объявления на сервере по разделу и виду: вещь, жильё, услуга, вакансия
export const adTypeOf = (ad: Pick<Ad, 'section' | 'kind'>): 'item' | 'rent' | 'service' | 'job' =>
  ad.section === 'services' ? 'service' : ad.section === 'jobs' ? 'job' : ad.kind === 'rent' ? 'rent' : 'item';

// «1 500 ₽» или «Договорная»
export function formatPrice(price: number | null): string {
  if (price === null) return t('ads.price.negotiable');
  return `${String(Math.round(price)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₽`;
}

// Цена объявления: «Бесплатно» у того, что отдают; у аренды с припиской «/ мес.» или «/ сутки»
export function formatAdPrice(ad: Pick<Ad, 'price' | 'kind' | 'rentTerm' | 'serviceDetails'>): string {
  if (ad.kind === 'give') return t('ads.price.free');
  // У услуги цена с единицей: «600 ₽ / час», «от 500 ₽»
  if (ad.serviceDetails?.priceUnit) {
    const service = formatServicePrice(ad.price, ad.serviceDetails.priceUnit);
    if (service) return service;
  }
  const price = formatPrice(ad.price);
  if (ad.kind !== 'rent' || ad.price === null) return price;
  return `${price} / ${ad.rentTerm === 'daily' ? t('ads.price.perDay') : t('ads.price.perMonth')}`;
}

export type AdDraft = {
  section: AdSection;
  kind: AdKind | null;
  title: string;
  description: string;
  price: string;
  negotiable: boolean;
  district: string;
  rentTerm: RentTerm;
};

export type AdDraftField = 'kind' | 'title' | 'description' | 'price' | 'district';
export type AdDraftErrors = Partial<Record<AdDraftField, string>>;

export const emptyAdDraft = (section: AdSection): AdDraft => ({
  section,
  kind: null,
  title: '',
  description: '',
  price: '',
  negotiable: false,
  district: '',
  rentTerm: 'monthly',
});

export const isRent = (draft: Pick<AdDraft, 'section' | 'kind'>) => draft.section === 'ads' && draft.kind === 'rent';

// Книгу отдают бесплатно — цену не спрашиваем
export const isFree = (draft: Pick<AdDraft, 'section' | 'kind'>) => draft.section === 'books' && draft.kind === 'give';

export function validateAdDraft(draft: AdDraft): AdDraftErrors {
  const errors: AdDraftErrors = {};
  if (SECTION_KINDS[draft.section].length > 0 && !draft.kind) errors.kind = t('ads.draft.chooseKind');

  const title = draft.title.trim();
  if (title === '') errors.title = t('ads.draft.enterTitle');
  else if (title.length > AD_TITLE_MAX) errors.title = t('ads.draft.maxLength', { max: AD_TITLE_MAX });

  const description = draft.description.trim();
  if (description === '') errors.description = t('ads.draft.enterDescription');
  else if (description.length > AD_DESCRIPTION_MAX) errors.description = t('ads.draft.maxLength', { max: AD_DESCRIPTION_MAX });

  const rent = isRent(draft);
  if (rent) {
    const district = draft.district.trim();
    if (district === '') errors.district = t('ads.draft.enterDistrict');
    else if (district.length > AD_DISTRICT_MAX) errors.district = t('ads.draft.maxLength', { max: AD_DISTRICT_MAX });
  }

  // У аренды цена обязательна всегда: «договорной» аренды не бывает
  if (!isFree(draft) && (rent || !draft.negotiable)) {
    const price = draft.price.trim();
    if (price === '') errors.price = rent ? t('ads.draft.enterPrice') : t('ads.draft.enterPriceOrNegotiable');
    else if (!/^\d+$/.test(price)) errors.price = t('ads.draft.digitsOnly');
    else if (Number(price) <= 0) errors.price = t('ads.draft.priceAboveZero');
    else if (Number(price) > AD_PRICE_MAX) errors.price = t('ads.draft.priceTooBig');
  }
  return errors;
}

// Цена из черновика: число или null для «Договорная»
export const priceOf = (draft: AdDraft): number | null =>
  isFree(draft) || (!isRent(draft) && draft.negotiable) ? null : Number(draft.price.trim());
