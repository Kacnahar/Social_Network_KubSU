// Форма «Предложить услугу»: категории, варианты выбора и проверки. Сервера для объявлений пока нет — всё живёт в приложении.
import type { Messenger } from './contact';
import type { DistrictChoice } from './rent';
import { t } from '../../i18n';

export type PriceUnit = 'hour' | 'lesson' | 'job' | 'from';
export type ServiceFormat = 'online' | 'home' | 'visit' | 'campus';
export type Experience = 'under1' | 'y1to3' | 'over3' | 'skip';
export type TimeSlot = 'weekdays' | 'weekend' | 'day' | 'evening' | 'agree' | 'skip';
export type ServiceAudience = 'boys' | 'girls' | 'all' | 'skip';

type Named = { value: string; label: string };
const named = (items: readonly string[]): Named[] => items.map((label, index) => ({ value: String(index), label }));

// Категории услуг с подкатегориями; у «Другого» подкатегорий нет — оно выбирается сразу
export const SERVICE_CATEGORIES: readonly { value: string; label: string; subs: readonly Named[] }[] = [
  { value: 'study', get label() { return t('ads.service.categories.study.label'); }, get subs() { return named([t('ads.service.categories.study.subs.0'), t('ads.service.categories.study.subs.1'), t('ads.service.categories.study.subs.2'), t('ads.service.categories.study.subs.3')]); } },
  { value: 'beauty', get label() { return t('ads.service.categories.beauty.label'); }, get subs() { return named([t('ads.service.categories.beauty.subs.0'), t('ads.service.categories.beauty.subs.1'), t('ads.service.categories.beauty.subs.2'), t('ads.service.categories.beauty.subs.3')]); } },
  { value: 'it', get label() { return t('ads.service.categories.it.label'); }, get subs() { return named([t('ads.service.categories.it.subs.0'), t('ads.service.categories.it.subs.1'), t('ads.service.categories.it.subs.2'), t('ads.service.categories.it.subs.3')]); } },
  { value: 'media', get label() { return t('ads.service.categories.media.label'); }, get subs() { return named([t('ads.service.categories.media.subs.0'), t('ads.service.categories.media.subs.1'), t('ads.service.categories.media.subs.2')]); } },
  { value: 'repair', get label() { return t('ads.service.categories.repair.label'); }, get subs() { return named([t('ads.service.categories.repair.subs.0'), t('ads.service.categories.repair.subs.1'), t('ads.common.other')]); } },
  { value: 'moving', get label() { return t('ads.service.categories.moving.label'); }, get subs() { return named([t('ads.service.categories.moving.subs.0'), t('ads.service.categories.moving.subs.1'), t('ads.service.categories.moving.subs.2')]); } },
  { value: 'sport', get label() { return t('ads.service.categories.sport.label'); }, get subs() { return named([t('ads.service.categories.sport.subs.0'), t('ads.service.categories.sport.subs.1'), t('ads.service.categories.sport.subs.2')]); } },
  { value: 'other', get label() { return t('ads.common.other'); }, subs: [] },
];

export const PRICE_UNITS: readonly { value: PriceUnit; label: string }[] = [
  { value: 'hour', get label() { return t('ads.service.units.hour'); } },
  { value: 'lesson', get label() { return t('ads.service.units.lesson'); } },
  { value: 'job', get label() { return t('ads.service.units.job'); } },
  { value: 'from', get label() { return t('ads.service.units.from'); } },
];

// Название вуза в тексте пока не используем (правило проекта), поэтому «В университете»
export const SERVICE_FORMATS: readonly { value: ServiceFormat; label: string }[] = [
  { value: 'online', get label() { return t('ads.service.formats.online'); } },
  { value: 'home', get label() { return t('ads.service.formats.home'); } },
  { value: 'visit', get label() { return t('ads.service.formats.visit'); } },
  { value: 'campus', get label() { return t('ads.service.formats.campus'); } },
];

export const EXPERIENCES: readonly { value: Experience; label: string }[] = [
  { value: 'under1', get label() { return t('ads.service.experience.under1'); } },
  { value: 'y1to3', get label() { return t('ads.service.experience.y1to3'); } },
  { value: 'over3', get label() { return t('ads.service.experience.over3'); } },
  { value: 'skip', get label() { return t('ads.common.skip'); } },
];

// «Когда удобно»: три группы (между группами в окне тонкая линия); «Не указать» снимает остальные галочки
export const TIME_SLOTS: readonly { value: TimeSlot; label: string; group: number }[] = [
  { value: 'weekdays', get label() { return t('ads.service.times.weekdays'); }, group: 0 },
  { value: 'weekend', get label() { return t('ads.service.times.weekend'); }, group: 0 },
  { value: 'day', get label() { return t('ads.service.times.day'); }, group: 1 },
  { value: 'evening', get label() { return t('ads.service.times.evening'); }, group: 1 },
  { value: 'agree', get label() { return t('ads.service.times.agree'); }, group: 2 },
  { value: 'skip', get label() { return t('ads.common.skip'); }, group: 2 },
];

export const SERVICE_AUDIENCES: readonly { value: ServiceAudience; label: string }[] = [
  { value: 'boys', get label() { return t('ads.service.audience.boys'); } },
  { value: 'girls', get label() { return t('ads.service.audience.girls'); } },
  { value: 'all', get label() { return t('ads.service.audience.all'); } },
  { value: 'skip', get label() { return t('ads.common.skip'); } },
];

// «Для кого» спрашиваем только у учёбы и красоты
export const asksAudience = (category: string | null): boolean => category === 'study' || category === 'beauty';

export const SERVICE_TITLE_MAX = 60;

export type ServiceDraft = {
  photos: string[];
  title: string;
  category: string | null;
  subcategory: string | null;
  price: string;
  negotiable: boolean;
  unit: PriceUnit;
  formats: ServiceFormat[];
  district: DistrictChoice | null;
  experience: Experience | null;
  times: TimeSlot[];
  audience: ServiceAudience | null;
  phone: string;
  messengers: Messenger[];
  description: string;
};

export type ServiceDetails = {
  category: string;
  subcategory: string | null;
  // null — цена договорная
  priceUnit: PriceUnit | null;
  formats: ServiceFormat[];
  district: Exclude<DistrictChoice, 'skip'> | null;
  experience: Exclude<Experience, 'skip'> | null;
  times: Exclude<TimeSlot, 'skip'>[];
  audience: Exclude<ServiceAudience, 'skip'> | null;
};

export const emptyServiceDraft = (): ServiceDraft => ({
  photos: [],
  title: '',
  category: null,
  subcategory: null,
  price: '',
  negotiable: false,
  unit: 'hour',
  formats: [],
  district: null,
  experience: null,
  times: [],
  audience: null,
  phone: '',
  messengers: [],
  description: '',
});

// «Опубликовать» ждёт название, категорию и цену (или «Договорная»); фото и остальное — по желанию
export const isServiceReady = (draft: ServiceDraft): boolean => draft.title.trim() !== '' && draft.category !== null && (draft.negotiable || Number(draft.price) > 0);

export const isServiceTouched = (draft: ServiceDraft): boolean => {
  const empty = emptyServiceDraft();
  return (Object.keys(empty) as (keyof ServiceDraft)[]).some((key) => {
    const value = draft[key];
    // Строки (в том числе единица цены «за час» по умолчанию) сравниваем с пустой формой
    if (typeof value === 'string') return value.trim() !== (empty[key] as string);
    if (Array.isArray(value)) return value.length > 0;
    return value !== empty[key];
  });
};

// Район спрашиваем только у тех, кто принимает «У меня»; иначе строку скрываем, значение не учитываем
export const showsDistrict = (formats: readonly ServiceFormat[]): boolean => formats.includes('home');
export const onlyOnline = (formats: readonly ServiceFormat[]): boolean => formats.length === 1 && formats[0] === 'online';

export function toServiceDetails(draft: ServiceDraft): ServiceDetails {
  return {
    category: draft.category as string,
    subcategory: draft.subcategory,
    priceUnit: draft.negotiable ? null : draft.unit,
    formats: draft.formats,
    district: !showsDistrict(draft.formats) || draft.district === null || draft.district === 'skip' ? null : draft.district,
    experience: draft.experience === null || draft.experience === 'skip' ? null : draft.experience,
    times: draft.times.filter((slot): slot is Exclude<TimeSlot, 'skip'> => slot !== 'skip'),
    audience: !asksAudience(draft.category) || draft.audience === null || draft.audience === 'skip' ? null : draft.audience,
  };
}

// Цена с единицей: «600 ₽ / час», «от 500 ₽», «1 200 ₽ / занятие», «1 500 ₽ / работа»
export function formatServicePrice(price: number | null, unit: PriceUnit | null | undefined): string | null {
  if (price === null) return null;
  const amount = `${String(Math.round(price)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₽`;
  if (unit === 'from') return t('ads.service.priceFrom', { amount });
  if (unit === 'hour') return t('ads.service.priceHour', { amount });
  if (unit === 'lesson') return t('ads.service.priceLesson', { amount });
  if (unit === 'job') return t('ads.service.priceJob', { amount });
  return amount;
}

// Что показать на карточке как «место»: район, «Онлайн», если только онлайн, иначе ничего
export const serviceWhere = (formats: readonly ServiceFormat[], districtText: string | null): string | null => districtText ?? (onlyOnline(formats) ? t('ads.service.formats.online') : null);
