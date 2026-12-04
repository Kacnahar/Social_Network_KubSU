// Форма «Разместить вакансию»: сферы, варианты выбора и проверки. Сервера для объявлений пока нет — всё живёт в приложении.
import type { Messenger } from './contact';
import type { DistrictChoice } from './rent';
import { t } from '../../i18n';

export type SalaryUnit = 'month' | 'shift' | 'hour';
export type Employment = 'full' | 'part' | 'side' | 'intern' | 'once';
export type JobSchedule = 'weekdays' | 'weekend' | 'day' | 'evening' | 'night' | 'flexible' | 'skip';
export type WorkFormat = 'office' | 'remote' | 'hybrid';
export type JobExperience = 'none' | 'under1' | 'y1to3' | 'over3';
export type Registration = 'official' | 'unofficial' | 'skip';

type Named = { value: string; label: string };
const named = (items: readonly string[]): Named[] => items.map((label, index) => ({ value: String(index), label }));

// Сферы с подсферами; у «Другого» подсфер нет — оно выбирается сразу
export const JOB_FIELDS: readonly { value: string; label: string; subs: readonly Named[] }[] = [
  { value: 'food', get label() { return t('ads.job.fields.food.label'); }, get subs() { return named([t('ads.job.fields.food.subs.0'), t('ads.job.fields.food.subs.1'), t('ads.job.fields.food.subs.2'), t('ads.job.fields.food.subs.3')]); } },
  { value: 'retail', get label() { return t('ads.job.fields.retail.label'); }, get subs() { return named([t('ads.job.fields.retail.subs.0'), t('ads.job.fields.retail.subs.1'), t('ads.job.fields.retail.subs.2')]); } },
  { value: 'office', get label() { return t('ads.job.fields.office.label'); }, get subs() { return named([t('ads.job.fields.office.subs.0'), t('ads.job.fields.office.subs.1'), t('ads.job.fields.office.subs.2')]); } },
  { value: 'it', get label() { return t('ads.job.fields.it.label'); }, get subs() { return named([t('ads.job.fields.it.subs.0'), t('ads.job.fields.it.subs.1'), t('ads.job.fields.it.subs.2'), t('ads.job.fields.it.subs.3')]); } },
  { value: 'education', get label() { return t('ads.job.fields.education.label'); }, get subs() { return named([t('ads.job.fields.education.subs.0'), t('ads.job.fields.education.subs.1'), t('ads.job.fields.education.subs.2')]); } },
  { value: 'delivery', get label() { return t('ads.job.fields.delivery.label'); }, get subs() { return named([t('ads.job.fields.delivery.subs.0'), t('ads.job.fields.delivery.subs.1'), t('ads.job.fields.delivery.subs.2')]); } },
  { value: 'promo', get label() { return t('ads.job.fields.promo.label'); }, get subs() { return named([t('ads.job.fields.promo.subs.0'), t('ads.job.fields.promo.subs.1'), t('ads.job.fields.promo.subs.2')]); } },
  { value: 'beauty', get label() { return t('ads.job.fields.beauty.label'); }, get subs() { return named([t('ads.job.fields.beauty.subs.0'), t('ads.job.fields.beauty.subs.1')]); } },
  { value: 'other', get label() { return t('ads.common.other'); }, subs: [] },
];

export const SALARY_UNITS: readonly { value: SalaryUnit; label: string }[] = [
  { value: 'month', get label() { return t('ads.job.units.month'); } },
  { value: 'shift', get label() { return t('ads.job.units.shift'); } },
  { value: 'hour', get label() { return t('ads.job.units.hour'); } },
];

export const EMPLOYMENTS: readonly { value: Employment; label: string }[] = [
  { value: 'full', get label() { return t('ads.job.employment.full'); } },
  { value: 'part', get label() { return t('ads.job.employment.part'); } },
  { value: 'side', get label() { return t('ads.job.employment.side'); } },
  { value: 'intern', get label() { return t('ads.job.employment.intern'); } },
  { value: 'once', get label() { return t('ads.job.employment.once'); } },
];

// График: три группы (между группами в окне тонкая линия); «Не указать» снимает остальные галочки и наоборот
export const SCHEDULES: readonly { value: JobSchedule; label: string; group: number }[] = [
  { value: 'weekdays', get label() { return t('ads.job.schedule.weekdays'); }, group: 0 },
  { value: 'weekend', get label() { return t('ads.job.schedule.weekend'); }, group: 0 },
  { value: 'day', get label() { return t('ads.job.schedule.day'); }, group: 1 },
  { value: 'evening', get label() { return t('ads.job.schedule.evening'); }, group: 1 },
  { value: 'night', get label() { return t('ads.job.schedule.night'); }, group: 1 },
  { value: 'flexible', get label() { return t('ads.job.schedule.flexible'); }, group: 2 },
  { value: 'skip', get label() { return t('ads.common.skip'); }, group: 2 },
];

export const WORK_FORMATS: readonly { value: WorkFormat; label: string }[] = [
  { value: 'office', get label() { return t('ads.job.format.office'); } },
  { value: 'remote', get label() { return t('ads.job.format.remote'); } },
  { value: 'hybrid', get label() { return t('ads.job.format.hybrid'); } },
];

export const JOB_EXPERIENCES: readonly { value: JobExperience; label: string }[] = [
  { value: 'none', get label() { return t('ads.job.experience.none'); } },
  { value: 'under1', get label() { return t('ads.job.experience.under1'); } },
  { value: 'y1to3', get label() { return t('ads.job.experience.y1to3'); } },
  { value: 'over3', get label() { return t('ads.job.experience.over3'); } },
];

export const REGISTRATIONS: readonly { value: Registration; label: string }[] = [
  { value: 'official', get label() { return t('ads.job.registration.official'); } },
  { value: 'unofficial', get label() { return t('ads.job.registration.unofficial'); } },
  { value: 'skip', get label() { return t('ads.common.skip'); } },
];

export const JOB_TITLE_MAX = 60;
export const JOB_COMPANY_MAX = 60;
export const JOB_ADDRESS_MAX = 80;
export const JOB_PHOTOS_MAX = 1;

export type JobDraft = {
  photos: string[];
  position: string;
  company: string;
  field: string | null;
  subfield: string | null;
  salaryFrom: string;
  salaryTo: string;
  salaryUnit: SalaryUnit;
  salaryNegotiable: boolean;
  employment: Employment[];
  schedule: JobSchedule[];
  format: WorkFormat | null;
  address: string;
  district: DistrictChoice | null;
  experience: JobExperience | null;
  studyFriendly: boolean;
  registration: Registration | null;
  phone: string;
  messengers: Messenger[];
  description: string;
};

export type JobDetails = {
  company: string;
  field: string;
  subfield: string | null;
  salaryFrom: number | null;
  salaryTo: number | null;
  // null — «По договорённости»
  salaryUnit: SalaryUnit | null;
  employment: Employment[];
  schedule: Exclude<JobSchedule, 'skip'>[];
  format: WorkFormat | null;
  address: string | null;
  district: Exclude<DistrictChoice, 'skip'> | null;
  experience: JobExperience | null;
  studyFriendly: boolean;
  registration: Exclude<Registration, 'skip'> | null;
};

export const emptyJobDraft = (): JobDraft => ({
  photos: [],
  position: '',
  company: '',
  field: null,
  subfield: null,
  salaryFrom: '',
  salaryTo: '',
  salaryUnit: 'month',
  salaryNegotiable: false,
  employment: [],
  schedule: [],
  format: null,
  address: '',
  district: null,
  experience: null,
  studyFriendly: false,
  registration: null,
  phone: '',
  messengers: [],
  description: '',
});

const num = (text: string): number | null => (text.trim() === '' ? null : Number(text));

// Зарплата задана: хотя бы одно из «от» и «до» (если оба — «от» не больше «до») или «По договорённости»
export function hasSalary(draft: Pick<JobDraft, 'salaryFrom' | 'salaryTo' | 'salaryNegotiable'>): boolean {
  if (draft.salaryNegotiable) return true;
  const from = num(draft.salaryFrom);
  const to = num(draft.salaryTo);
  if ((from === null || from <= 0) && (to === null || to <= 0)) return false;
  return from === null || to === null || from <= to;
}

// «Опубликовать» ждёт должность, компанию, сферу и зарплату; фото и остальное — по желанию
export const isJobReady = (draft: JobDraft): boolean => draft.position.trim() !== '' && draft.company.trim() !== '' && draft.field !== null && hasSalary(draft);

export const isJobTouched = (draft: JobDraft): boolean => {
  const empty = emptyJobDraft();
  return (Object.keys(empty) as (keyof JobDraft)[]).some((key) => {
    const value = draft[key];
    if (typeof value === 'string') return value.trim() !== (empty[key] as string);
    if (Array.isArray(value)) return value.length > 0;
    return value !== empty[key];
  });
};

// Адрес и район нужны, если работа не только удалённая; при «Удалённо» строки скрываем, значения не учитываем
export const showsPlace = (format: WorkFormat | null): boolean => format !== 'remote';

export function toJobDetails(draft: JobDraft): JobDetails {
  const place = showsPlace(draft.format);
  return {
    company: draft.company.trim(),
    field: draft.field as string,
    subfield: draft.subfield,
    salaryFrom: draft.salaryNegotiable ? null : num(draft.salaryFrom),
    salaryTo: draft.salaryNegotiable ? null : num(draft.salaryTo),
    salaryUnit: draft.salaryNegotiable ? null : draft.salaryUnit,
    employment: draft.employment,
    schedule: draft.schedule.filter((slot): slot is Exclude<JobSchedule, 'skip'> => slot !== 'skip'),
    format: draft.format,
    address: place && draft.address.trim() !== '' ? draft.address.trim() : null,
    district: !place || draft.district === null || draft.district === 'skip' ? null : draft.district,
    experience: draft.experience,
    studyFriendly: draft.studyFriendly,
    registration: draft.registration === null || draft.registration === 'skip' ? null : draft.registration,
  };
}

const money = (value: number) => `${String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}`;
const UNIT_SHORT: Record<SalaryUnit, () => string> = {
  month: () => t('ads.job.unitShort.month'),
  shift: () => t('ads.job.unitShort.shift'),
  hour: () => t('ads.job.unitShort.hour'),
};

// «от 30 000 ₽ / мес.», «до 50 000 ₽ / смена», «30 000–50 000 ₽ / час»; null — «По договорённости» или зарплаты нет
export function formatSalary(from: number | null, to: number | null, unit: SalaryUnit | null | undefined): string | null {
  if (from === null && to === null) return null;
  const range = from !== null && to !== null ? (from === to ? money(from) : `${money(from)}–${money(to)}`) : from !== null ? t('ads.job.salaryFrom', { amount: money(from) }) : t('ads.job.salaryTo', { amount: money(to as number) });
  return `${range} ₽${unit ? ` / ${UNIT_SHORT[unit]()}` : ''}`;
}
