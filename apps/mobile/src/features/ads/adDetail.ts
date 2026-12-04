// Страница объявления: что показать для каждого из четырёх типов — Вещь, Жильё, Услуга, Вакансия.
// Чистая логика без экрана: из объявления получаем цену, метки, список характеристик и т. д. Показываем только заполненное
// и не «Не указать».
import { dateFormat } from '../../i18n/format';
import { formatPostTime } from '../../lib/relativeTime';
import { cardPrice, type Ad } from './ads';
import { EXPERIENCES, SERVICE_AUDIENCES, SERVICE_CATEGORIES, SERVICE_FORMATS, TIME_SLOTS } from './service';
import { AUDIENCES, AMENITIES, DISTRICTS, HOUSING_TYPES, RENT_TERM_CHOICES, ROOMS_COUNTS, TIMES_TO_UNI, UTILITIES, type Amenity } from './rent';
import { EMPLOYMENTS, JOB_EXPERIENCES, JOB_FIELDS, REGISTRATIONS, SCHEDULES, WORK_FORMATS } from './job';
import { categoryLabel, conditionLabel, placeLabel } from './sell';
import { t } from '../../i18n';

export type AdType = 'item' | 'rent' | 'service' | 'job';
export type Spec = { label: string; value: string };

export type AdView = {
  type: AdType;
  price: string;
  // Маленькая метка под ценой: «Торг» / «Обмен»
  tag: string | null;
  title: string;
  // Серым под названием: район · время публикации
  meta: string;
  // Вакансия: метки занятости, формата и «Можно совмещать с учёбой»
  badges: string[];
  // Жильё: «2 комн. · 45 м² · 3/9 этаж»
  homeStats: string[];
  specs: Spec[];
  amenities: { value: Amenity; label: string }[];
  address: string | null;
  // Вакансия: работодатель
  company: string | null;
  // «Написать» или (у вакансии) «Откликнуться»
  actionLabel: string;
};

export function typeOfAd(ad: Pick<Ad, 'section' | 'kind'>): AdType {
  if (ad.section === 'jobs') return 'job';
  if (ad.section === 'services') return 'service';
  if (ad.kind === 'rent') return 'rent';
  return 'item';
}

const label = <T extends string>(list: readonly { value: T; label: string }[], value: T | null | undefined): string | null => list.find((item) => item.value === value)?.label ?? null;
const labels = <T extends string>(list: readonly { value: T; label: string }[], values: readonly T[]): string | null => {
  const found = list.filter((item) => values.includes(item.value)).map((item) => item.label);
  return found.length > 0 ? found.join(', ') : null;
};
const yesNo = (value: 'yes' | 'no' | null | undefined): string | null => (value === 'yes' ? t('ads.detail.allowed') : value === 'no' ? t('ads.detail.notAllowed') : null);
const money = (value: number) => `${String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₽`;

// Оставляем только заполненные характеристики
const filled = (specs: readonly (readonly [string, string | null])[]): Spec[] => specs.filter((pair): pair is readonly [string, string] => pair[1] !== null && pair[1] !== '').map(([name, value]) => ({ label: name, value }));

export function buildAdView(ad: Ad, now: Date): AdView {
  const type = typeOfAd(ad);
  const rent = ad.rentDetails ?? null;
  const service = ad.serviceDetails ?? null;
  const job = ad.jobDetails ?? null;

  let specs: Spec[] = [];
  let tag: string | null = null;
  let badges: string[] = [];
  let homeStats: string[] = [];
  let amenities: AdView['amenities'] = [];
  let address: string | null = null;
  let company: string | null = null;
  let where: string | null = ad.district;

  if (type === 'item') {
    tag = ad.trade === 'bargain' ? t('ads.detail.bargain') : ad.trade === 'swap' ? t('ads.detail.swap') : null;
    specs = filled([
      [t('ads.detail.specs.category'), categoryLabel(ad.itemCategory, ad.itemSubcategory)],
      [t('ads.detail.specs.condition'), conditionLabel(ad.condition)],
      [t('ads.detail.specs.meetingPlace'), placeLabel(ad.meetingPlace)],
    ]);
  }

  if (type === 'rent' && rent) {
    const rooms = rent.housingType === 'bed' ? null : label(ROOMS_COUNTS, rent.rooms);
    homeStats = [
      rooms === null ? '' : rent.rooms === 'studio' ? rooms : t('ads.detail.roomsCount', { rooms }),
      rent.area !== null ? t('ads.rent.areaShort', { area: rent.area }) : '',
      rent.floor !== null ? (rent.floors !== null ? t('ads.detail.floorOf', { floor: rent.floor, floors: rent.floors }) : t('ads.detail.floor', { floor: rent.floor })) : '',
    ].filter(Boolean);
    specs = filled([
      [t('ads.detail.specs.type'), label(HOUSING_TYPES, rent.housingType)],
      [t('ads.detail.specs.term'), label(RENT_TERM_CHOICES, rent.term)],
      [t('ads.detail.specs.deposit'), rent.noDeposit ? t('ads.detail.noDeposit') : rent.deposit !== null ? money(rent.deposit) : null],
      [t('ads.detail.specs.utilities'), label(UTILITIES, rent.utilities)],
      [t('ads.detail.specs.audience'), label(AUDIENCES, rent.audience)],
      [t('ads.detail.specs.pets'), yesNo(rent.pets)],
      [t('ads.detail.specs.smoking'), yesNo(rent.smoking)],
      [t('ads.detail.specs.timeToUni'), rent.timeToUni === null ? null : label(TIMES_TO_UNI, rent.timeToUni)],
    ]);
    amenities = AMENITIES.filter((item) => rent.amenities.includes(item.value));
    address = rent.address;
    where = label(DISTRICTS, rent.district) ?? ad.district;
  }

  if (type === 'service' && service) {
    const category = SERVICE_CATEGORIES.find((item) => item.value === service.category);
    const sub = category?.subs.find((item) => item.value === service.subcategory)?.label;
    specs = filled([
      [t('ads.detail.specs.category'), category ? (sub ? `${category.label} · ${sub}` : category.label) : null],
      [t('ads.detail.specs.forWhom'), service.audience === null ? null : label(SERVICE_AUDIENCES, service.audience)],
      [t('ads.detail.specs.format'), labels(SERVICE_FORMATS, service.formats)],
      [t('ads.detail.specs.district'), label(DISTRICTS, service.district)],
      [t('ads.detail.specs.experience'), service.experience === null ? null : label(EXPERIENCES, service.experience)],
      [t('ads.detail.specs.whenConvenient'), labels(TIME_SLOTS, service.times)],
    ]);
    where = label(DISTRICTS, service.district) ?? ad.district;
  }

  if (type === 'job' && job) {
    const field = JOB_FIELDS.find((item) => item.value === job.field);
    const sub = field?.subs.find((item) => item.value === job.subfield)?.label;
    company = job.company;
    badges = [
      ...EMPLOYMENTS.filter((item) => job.employment.includes(item.value)).map((item) => item.label),
      label(WORK_FORMATS, job.format) ?? '',
      job.studyFriendly ? t('ads.detail.studyFriendly') : '',
    ].filter(Boolean);
    specs = filled([
      [t('ads.detail.specs.field'), field ? (sub ? `${field.label} · ${sub}` : field.label) : null],
      [t('ads.detail.specs.schedule'), labels(SCHEDULES.filter((item) => item.value !== 'skip'), job.schedule)],
      [t('ads.detail.specs.experience'), label(JOB_EXPERIENCES, job.experience)],
      [t('ads.detail.specs.registration'), job.registration === null ? null : label(REGISTRATIONS, job.registration)],
    ]);
    address = job.address;
    where = label(DISTRICTS, job.district) ?? ad.district;
  }

  const meta = [where, formatPostTime(new Date(ad.createdAt), now)].filter(Boolean).join(' · ');
  return {
    type,
    price: cardPrice(ad),
    tag,
    title: ad.title,
    meta,
    badges,
    homeStats,
    specs,
    amenities,
    address,
    company,
    actionLabel: type === 'job' ? t('ads.detail.respond') : t('ads.detail.write'),
  };
}

// «В приложении с ноября 2026»
export function sinceText(since: string | undefined): string | null {
  if (!since) return null;
  const date = new Date(since);
  if (Number.isNaN(date.getTime())) return null;
  // С числом месяц стоит в нужной форме («сентября»); число потом отбрасываем
  const parts = dateFormat({ day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(date);
  const month = parts.find((part) => part.type === 'month')?.value ?? '';
  const year = parts.find((part) => part.type === 'year')?.value ?? '';
  return t('ads.detail.sinceText', { month, year });
}

// «3 объявления»
export function adsCountText(count: number): string {
  return t('ads.detail.adsCount', { count });
}
