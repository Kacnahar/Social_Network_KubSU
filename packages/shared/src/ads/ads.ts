import { z } from 'zod';
import { authorSchema } from '../core/author';

// Модуль «Объявления» (Каталог → Объявления): вещи, жильё, услуги, вакансии. Всё от имени открытого профиля.
// Значения списков совпадают с формами приложения (apps/mobile/src/features/ads/*.ts); подписи к ним — в переводе.

export const AD_TYPES = ['item', 'rent', 'service', 'job'] as const;
export type AdTypeId = (typeof AD_TYPES)[number];

export const AD_TITLE_LIMIT = 80;
export const AD_DESCRIPTION_LIMIT = 3000;
export const AD_PHOTOS_LIMIT = 10;
export const AD_JOB_PHOTOS_LIMIT = 1;
export const AD_PRICE_LIMIT = 100_000_000;
export const AD_ADDRESS_LIMIT = 80;
export const AD_COMPANY_LIMIT = 60;
export const AD_AREA_LIMIT = 10_000;
export const AD_FLOOR_LIMIT = 200;
// Объявление живёт 30 дней, потом скрывается из списка; автор может продлить. Через 90 дней после публикации
// или продления (то есть через 60 дней после того, как скрылось) удаляется вместе с фото
export const AD_LIFETIME_DAYS = 30;
export const AD_PURGE_AFTER_DAYS = 90;
export const AD_PAGE_SIZE = 20;

export const DISTRICT_IDS = ['west', 'center', 'prikuban', 'karasun', 'adygea', 'berezovsky', 'elizavetinsky', 'kalininsky', 'pashkovsky', 'starokorsunsky', 'dinskoy'] as const;
export const MESSENGER_IDS = ['whatsapp', 'telegram', 'max'] as const;
export type MessengerId = (typeof MESSENGER_IDS)[number];

export const ITEM_CATEGORY_IDS = ['books', 'stationery', 'electronics', 'computers', 'phones', 'clothes', 'accessories', 'home', 'appliances', 'sport', 'beauty', 'hobby', 'music', 'tickets', 'other'] as const;
export const SERVICE_CATEGORY_IDS = ['study', 'beauty', 'it', 'media', 'repair', 'moving', 'sport', 'other'] as const;
export const JOB_FIELD_IDS = ['food', 'retail', 'office', 'it', 'education', 'delivery', 'promo', 'beauty', 'other'] as const;
// «Для кого» у услуг спрашиваем только в учёбе и красоте
export const serviceAsksAudience = (category: string | null | undefined): boolean => category === 'study' || category === 'beauty';

// Подкатегория — номер пункта в списке категории («0», «1», …); у «Другого» подкатегорий нет
const subcategory = z
  .string()
  .regex(/^\d{1,2}$/)
  .nullable();
const district = z.enum(DISTRICT_IDS).nullable();
const money = z.number().int().min(0).max(AD_PRICE_LIMIT);
const uniqueList = <T extends readonly [string, ...string[]]>(values: T) =>
  z
    .array(z.enum(values))
    .max(values.length)
    .refine((list) => new Set(list).size === list.length, { message: 'Повтор в списке' });

export const itemDetailsSchema = z.object({
  itemCategory: z.enum(ITEM_CATEGORY_IDS),
  itemSubcategory: subcategory,
  condition: z.enum(['new', 'used']).nullable(),
  meetingPlace: z.enum(['campus', 'dorm1', 'dorm2', 'dorm3', 'dorm4', 'dorm5']).nullable(),
});
export type ItemDetailsData = z.infer<typeof itemDetailsSchema>;

export const rentDetailsSchema = z.object({
  housingType: z.enum(['flat', 'room', 'bed', 'house']),
  address: z.string().trim().min(1).max(AD_ADDRESS_LIMIT),
  district,
  timeToUni: z.enum(['m10', 'm20', 'm40', 'm40plus']).nullable(),
  term: z.enum(['long', 'daily', 'semester']),
  rooms: z.enum(['studio', 'r1', 'r2', 'r3', 'r4plus']).nullable(),
  area: z.number().positive().max(AD_AREA_LIMIT).nullable(),
  floor: z.number().int().min(-5).max(AD_FLOOR_LIMIT).nullable(),
  floors: z.number().int().min(1).max(AD_FLOOR_LIMIT).nullable(),
  deposit: money.nullable(),
  noDeposit: z.boolean(),
  utilities: z.enum(['included', 'separate']).nullable(),
  audience: z.enum(['one', 'roommate', 'girls', 'boys', 'any']).nullable(),
  amenities: uniqueList(['furniture', 'wifi', 'washer', 'fridge', 'ac']),
  pets: z.enum(['yes', 'no']).nullable(),
  smoking: z.enum(['yes', 'no']).nullable(),
});
export type RentDetailsData = z.infer<typeof rentDetailsSchema>;

export const serviceDetailsSchema = z.object({
  category: z.enum(SERVICE_CATEGORY_IDS),
  subcategory,
  // null — цена договорная
  priceUnit: z.enum(['hour', 'lesson', 'job', 'from']).nullable(),
  formats: uniqueList(['online', 'home', 'visit', 'campus']),
  district,
  experience: z.enum(['under1', 'y1to3', 'over3']).nullable(),
  times: uniqueList(['weekdays', 'weekend', 'day', 'evening', 'agree']),
  audience: z.enum(['boys', 'girls', 'all']).nullable(),
});
export type ServiceDetailsData = z.infer<typeof serviceDetailsSchema>;

export const jobDetailsSchema = z
  .object({
    company: z.string().trim().min(1).max(AD_COMPANY_LIMIT),
    field: z.enum(JOB_FIELD_IDS),
    subfield: subcategory,
    salaryFrom: money.nullable(),
    salaryTo: money.nullable(),
    // null — «По договорённости»
    salaryUnit: z.enum(['month', 'shift', 'hour']).nullable(),
    employment: uniqueList(['full', 'part', 'side', 'intern', 'once']),
    schedule: uniqueList(['weekdays', 'weekend', 'day', 'evening', 'night', 'flexible']),
    format: z.enum(['office', 'remote', 'hybrid']).nullable(),
    address: z.string().trim().min(1).max(AD_ADDRESS_LIMIT).nullable(),
    district,
    experience: z.enum(['none', 'under1', 'y1to3', 'over3']).nullable(),
    studyFriendly: z.boolean(),
    registration: z.enum(['official', 'unofficial']).nullable(),
  })
  // Зарплата: «от» и/или «до» с единицей (от не больше до) — или «По договорённости» без сумм
  .refine(
    (job) =>
      job.salaryUnit === null
        ? job.salaryFrom === null && job.salaryTo === null
        : (job.salaryFrom ?? 0) + (job.salaryTo ?? 0) > 0 && (job.salaryFrom === null || job.salaryTo === null || job.salaryFrom <= job.salaryTo),
    { message: 'Укажите зарплату или «По договорённости»' },
  );
export type JobDetailsData = z.infer<typeof jobDetailsSchema>;

// Контакт для связи: телефон (10 цифр без +7) и мессенджеры на этом номере. Телефон в объявлении разрешён
// решением управляющего 2026-12-06 (исключение из правила 5): его пишет сам автор, и видят его все вошедшие
export const adContactSchema = z.object({
  phone: z
    .string()
    .regex(/^\d{10}$/)
    .nullable(),
  messengers: uniqueList(MESSENGER_IDS),
});
export type AdContact = z.infer<typeof adContactSchema>;

const commonFields = {
  title: z.string().trim().min(1).max(AD_TITLE_LIMIT),
  description: z.string().trim().max(AD_DESCRIPTION_LIMIT).default(''),
  // null — «Договорная» (у вакансии цены нет: вместо неё зарплата в характеристиках)
  price: money.nullable(),
  // Фото, загруженные через POST /v1/media?purpose=ad, по порядку (первое — обложка)
  photoMediaIds: z
    .array(z.uuid())
    .max(AD_PHOTOS_LIMIT)
    .default([])
    .refine((ids) => new Set(ids).size === ids.length, { message: 'Одно фото нельзя прикрепить дважды' }),
  contact: adContactSchema.default({ phone: null, messengers: [] }),
};

// Создать или изменить объявление. Тип задаётся при создании; при изменении тип менять нельзя
export const saveAdRequestSchema = z
  .discriminatedUnion('type', [
    z.object({ type: z.literal('item'), ...commonFields, details: itemDetailsSchema }),
    z.object({ type: z.literal('rent'), ...commonFields, details: rentDetailsSchema }),
    z.object({ type: z.literal('service'), ...commonFields, details: serviceDetailsSchema }),
    z.object({ type: z.literal('job'), ...commonFields, details: jobDetailsSchema }),
  ])
  .superRefine((ad, ctx) => {
    if (ad.type === 'job' && ad.price !== null) ctx.addIssue({ code: 'custom', path: ['price'], message: 'У вакансии вместо цены — зарплата' });
    if (ad.type === 'job' && ad.photoMediaIds.length > AD_JOB_PHOTOS_LIMIT) ctx.addIssue({ code: 'custom', path: ['photoMediaIds'], message: 'У вакансии одно фото' });
    if (ad.type === 'rent' && ad.photoMediaIds.length === 0) ctx.addIssue({ code: 'custom', path: ['photoMediaIds'], message: 'Добавьте хотя бы одно фото' });
    if (ad.type === 'service' && (ad.price === null) !== (ad.details.priceUnit === null)) {
      ctx.addIssue({ code: 'custom', path: ['price'], message: 'Цена и единица цены указываются вместе' });
    }
    if (ad.contact.phone === null && ad.contact.messengers.length > 0) ctx.addIssue({ code: 'custom', path: ['contact'], message: 'Мессенджеры — только вместе с телефоном' });
  });
export type SaveAdRequest = z.input<typeof saveAdRequestSchema>;
export type SaveAdInput = z.output<typeof saveAdRequestSchema>;

export const adPhotoSchema = z.object({ mediaId: z.string(), url: z.string(), width: z.number().int(), height: z.number().int() });

// Объявление в ответе сервера. details — характеристики своего типа (см. схемы выше)
export const adSchema = z.object({
  adId: z.string(),
  type: z.enum(AD_TYPES),
  title: z.string(),
  description: z.string(),
  price: z.number().nullable(),
  details: z.union([itemDetailsSchema, rentDetailsSchema, serviceDetailsSchema, jobDetailsSchema]),
  photos: z.array(adPhotoSchema),
  contact: adContactSchema,
  author: authorSchema.extend({
    // Когда автор появился в приложении и сколько у него активных объявлений — для страницы объявления
    since: z.iso.datetime(),
    adCount: z.number().int(),
  }),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  expiresAt: z.iso.datetime(),
  // Моё объявление (или я админ): можно менять и удалять
  canEdit: z.boolean(),
  mine: z.boolean(),
  // Можно ли смотрящему написать автору в личные сообщения (роль, блокировка, «Кто может писать мне»)
  canMessage: z.boolean(),
  // Смотрящий добавил объявление в избранное (♡)
  favorite: z.boolean(),
});
export type AdData = z.infer<typeof adSchema>;

export const AD_SORT_IDS = ['new', 'old', 'cheap', 'expensive', 'az', 'za'] as const;
export type AdSortId = (typeof AD_SORT_IDS)[number];

export const adsPageSchema = z.object({
  ads: z.array(adSchema),
  // Сколько всего подходит под фильтры (кнопка «Показать N объявлений»)
  total: z.number().int(),
  // С какого места просить следующую страницу; null — больше нет
  nextOffset: z.number().int().nullable(),
});
export type AdsPage = z.infer<typeof adsPageSchema>;

// Числа статистики: просмотры и «написали» — разные люди (свои просмотры не считаются), избранное — сколько держат сейчас
export const adStatsTotalsSchema = z.object({ views: z.number().int(), contacts: z.number().int(), favorites: z.number().int() });
export type AdStatsTotals = z.infer<typeof adStatsTotalsSchema>;

// «Мои объявления»: объявление и короткие числа статистики за всё время
export const myAdsPageSchema = z.object({
  items: z.array(z.object({ ad: adSchema, stats: adStatsTotalsSchema })),
  nextOffset: z.number().int().nullable(),
});
export type MyAdsPage = z.infer<typeof myAdsPageSchema>;

export const AD_STATS_PERIODS = [7, 30] as const;
export type AdStatsPeriod = (typeof AD_STATS_PERIODS)[number];

// Статистика для автора: за всё время и по дням периода (день — ГГГГ-ММ-ДД по московскому времени).
// По дням: просмотры — разные люди за этот день, «написали» — кто написал впервые, избранное — сколько добавили
export const adStatsSchema = z.object({
  totals: adStatsTotalsSchema,
  days: z.array(adStatsTotalsSchema.extend({ day: z.string() })),
});
export type AdStats = z.infer<typeof adStatsSchema>;
