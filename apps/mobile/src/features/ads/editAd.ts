// Правка объявления: какой экран формы открыть и как заполнить форму из объявления с сервера.
// И обратно — что отправить на сервер из формы (общие поля: название, описание, цена, контакт).
import type { SaveAdRequest } from '@app/shared';
import type { Ad } from './ads';
import { contactFields, phoneDigitsOf, type Messenger } from './contact';
import type { JobDraft } from './job';
import type { RentDraft } from './rent';
import type { SellDraft } from './sell';
import type { ServiceDraft } from './service';

export const editPathOf = (ad: Pick<Ad, 'section' | 'kind'>): '/ad/new-sell' | '/ad/new-rent' | '/ad/new-service' | '/ad/new-job' =>
  ad.section === 'services' ? '/ad/new-service' : ad.section === 'jobs' ? '/ad/new-job' : ad.kind === 'rent' ? '/ad/new-rent' : '/ad/new-sell';

const text = (value: number | null | undefined): string => (value === null || value === undefined ? '' : String(value));
const contactOf = (ad: Ad): { phone: string; messengers: Messenger[] } => ({ phone: phoneDigitsOf(ad.phone), messengers: ad.messengers ?? [] });

// Контакт для сервера: 10 цифр номера (без «+7» и маски) и мессенджеры; неполный номер — как будто телефона нет
export function contactForServer(draft: { phone: string; messengers: readonly Messenger[] }): SaveAdRequest['contact'] {
  const contact = contactFields(draft);
  return { phone: contact.phone ? phoneDigitsOf(contact.phone) : null, messengers: contact.messengers };
}

export const sellDraftOf = (ad: Ad): SellDraft => ({
  photos: ad.photos,
  title: ad.title,
  price: text(ad.price),
  negotiable: ad.price === null,
  category: ad.itemCategory ?? null,
  subcategory: ad.itemSubcategory ?? null,
  condition: ad.condition ?? null,
  place: ad.meetingPlace ?? null,
  ...contactOf(ad),
  description: ad.description,
});

export function rentDraftOf(ad: Ad): RentDraft | null {
  const d = ad.rentDetails;
  if (!d) return null;
  return {
    photos: ad.photos,
    housingType: d.housingType,
    price: text(ad.price),
    negotiable: ad.price === null,
    address: d.address,
    district: d.district,
    // В объявлении «Не указать» хранится как пусто; в форме это отдельный выбор
    timeToUni: d.timeToUni ?? 'skip',
    term: d.term,
    rooms: d.rooms,
    area: text(d.area),
    floor: text(d.floor),
    floors: text(d.floors),
    deposit: text(d.deposit),
    noDeposit: d.noDeposit,
    utilities: d.utilities,
    audience: d.audience,
    amenities: d.amenities,
    pets: d.pets,
    smoking: d.smoking,
    ...contactOf(ad),
    description: ad.description,
  };
}

export function serviceDraftOf(ad: Ad): ServiceDraft | null {
  const d = ad.serviceDetails;
  if (!d) return null;
  return {
    photos: ad.photos,
    title: ad.title,
    category: d.category,
    subcategory: d.subcategory,
    price: text(ad.price),
    negotiable: ad.price === null,
    unit: d.priceUnit ?? 'hour',
    formats: d.formats,
    district: d.district,
    experience: d.experience,
    times: d.times,
    audience: d.audience,
    ...contactOf(ad),
    description: ad.description,
  };
}

export function jobDraftOf(ad: Ad): JobDraft | null {
  const d = ad.jobDetails;
  if (!d) return null;
  return {
    photos: ad.photos,
    position: ad.title,
    company: d.company,
    field: d.field,
    subfield: d.subfield,
    salaryFrom: text(d.salaryFrom),
    salaryTo: text(d.salaryTo),
    salaryUnit: d.salaryUnit ?? 'month',
    salaryNegotiable: d.salaryUnit === null,
    employment: d.employment,
    schedule: d.schedule,
    format: d.format,
    address: d.address ?? '',
    district: d.district,
    experience: d.experience,
    studyFriendly: d.studyFriendly,
    registration: d.registration,
    ...contactOf(ad),
    description: ad.description,
  };
}
