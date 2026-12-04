// Форма «Продать вещь»: категории, состояния и проверки. Сервера для объявлений пока нет — всё живёт в приложении.
import type { Messenger } from './contact';
import { t } from '../../i18n';

export type ItemCategory = string;
export type ItemCondition = 'new' | 'used';
export type MeetingPlace = 'campus' | 'dorm1' | 'dorm2' | 'dorm3' | 'dorm4' | 'dorm5';

type Named = { value: string; label: string };
const named = (items: readonly string[]): Named[] => items.map((label, index) => ({ value: String(index), label }));

// Категории с подкатегориями. У «Другого» подкатегорий нет — оно выбирается сразу.
export const ITEM_CATEGORIES: readonly { value: ItemCategory; label: string; subs: readonly Named[] }[] = [
  { value: 'books', get label() { return t('ads.itemCategories.books.label'); }, get subs() { return named([t('ads.itemCategories.books.subs.0'), t('ads.itemCategories.books.subs.1'), t('ads.itemCategories.books.subs.2'), t('ads.itemCategories.books.subs.3'), t('ads.common.other')]); } },
  { value: 'stationery', get label() { return t('ads.itemCategories.stationery.label'); }, get subs() { return named([t('ads.itemCategories.stationery.subs.0'), t('ads.itemCategories.stationery.subs.1'), t('ads.itemCategories.stationery.subs.2'), t('ads.itemCategories.stationery.subs.3'), t('ads.itemCategories.stationery.subs.4')]); } },
  { value: 'electronics', get label() { return t('ads.itemCategories.electronics.label'); }, get subs() { return named([t('ads.itemCategories.electronics.subs.0'), t('ads.itemCategories.electronics.subs.1'), t('ads.itemCategories.electronics.subs.2'), t('ads.itemCategories.electronics.subs.3'), t('ads.common.other')]); } },
  { value: 'computers', get label() { return t('ads.itemCategories.computers.label'); }, get subs() { return named([t('ads.itemCategories.computers.subs.0'), t('ads.itemCategories.computers.subs.1'), t('ads.itemCategories.computers.subs.2'), t('ads.itemCategories.computers.subs.3'), t('ads.itemCategories.computers.subs.4')]); } },
  { value: 'phones', get label() { return t('ads.itemCategories.phones.label'); }, get subs() { return named([t('ads.itemCategories.phones.subs.0'), t('ads.itemCategories.phones.subs.1'), t('ads.itemCategories.phones.subs.2'), t('ads.itemCategories.phones.subs.3'), t('ads.common.other')]); } },
  { value: 'clothes', get label() { return t('ads.itemCategories.clothes.label'); }, get subs() { return named([t('ads.itemCategories.clothes.subs.0'), t('ads.itemCategories.clothes.subs.1'), t('ads.itemCategories.clothes.subs.2'), t('ads.itemCategories.clothes.subs.3'), t('ads.itemCategories.clothes.subs.4')]); } },
  { value: 'accessories', get label() { return t('ads.itemCategories.accessories.label'); }, get subs() { return named([t('ads.itemCategories.accessories.subs.0'), t('ads.itemCategories.accessories.subs.1'), t('ads.itemCategories.accessories.subs.2'), t('ads.itemCategories.accessories.subs.3'), t('ads.itemCategories.accessories.subs.4')]); } },
  { value: 'home', get label() { return t('ads.itemCategories.home.label'); }, get subs() { return named([t('ads.itemCategories.home.subs.0'), t('ads.itemCategories.home.subs.1'), t('ads.itemCategories.home.subs.2'), t('ads.itemCategories.home.subs.3'), t('ads.itemCategories.home.subs.4')]); } },
  { value: 'appliances', get label() { return t('ads.itemCategories.appliances.label'); }, get subs() { return named([t('ads.itemCategories.appliances.subs.0'), t('ads.itemCategories.appliances.subs.1'), t('ads.itemCategories.appliances.subs.2'), t('ads.itemCategories.appliances.subs.3'), t('ads.common.other')]); } },
  { value: 'sport', get label() { return t('ads.itemCategories.sport.label'); }, get subs() { return named([t('ads.itemCategories.sport.subs.0'), t('ads.itemCategories.sport.subs.1'), t('ads.itemCategories.sport.subs.2'), t('ads.itemCategories.sport.subs.3'), t('ads.common.other')]); } },
  { value: 'beauty', get label() { return t('ads.itemCategories.beauty.label'); }, get subs() { return named([t('ads.itemCategories.beauty.subs.0'), t('ads.itemCategories.beauty.subs.1'), t('ads.itemCategories.beauty.subs.2'), t('ads.itemCategories.beauty.subs.3'), t('ads.common.other')]); } },
  { value: 'hobby', get label() { return t('ads.itemCategories.hobby.label'); }, get subs() { return named([t('ads.itemCategories.hobby.subs.0'), t('ads.itemCategories.hobby.subs.1'), t('ads.itemCategories.hobby.subs.2'), t('ads.itemCategories.hobby.subs.3'), t('ads.common.other')]); } },
  { value: 'music', get label() { return t('ads.itemCategories.music.label'); }, get subs() { return named([t('ads.itemCategories.music.subs.0'), t('ads.itemCategories.music.subs.1'), t('ads.itemCategories.music.subs.2'), t('ads.itemCategories.music.subs.3'), t('ads.common.other')]); } },
  { value: 'tickets', get label() { return t('ads.itemCategories.tickets.label'); }, get subs() { return named([t('ads.itemCategories.tickets.subs.0'), t('ads.itemCategories.tickets.subs.1'), t('ads.itemCategories.tickets.subs.2'), t('ads.itemCategories.tickets.subs.3'), t('ads.common.other')]); } },
  { value: 'other', get label() { return t('ads.common.other'); }, subs: [] },
];

export const ITEM_CONDITIONS: readonly { value: ItemCondition; label: string }[] = [
  { value: 'new', get label() { return t('ads.sell.conditionNew'); } },
  { value: 'used', get label() { return t('ads.sell.conditionUsed'); } },
];

// Название университета в тексте пока не используем (правило проекта), поэтому «Университет»
export const MEETING_PLACES: readonly { value: MeetingPlace; label: string }[] = [
  { value: 'campus', get label() { return t('ads.sell.placeCampus'); } },
  { value: 'dorm1', get label() { return t('ads.sell.placeDorm', { number: 1 }); } },
  { value: 'dorm2', get label() { return t('ads.sell.placeDorm', { number: 2 }); } },
  { value: 'dorm3', get label() { return t('ads.sell.placeDorm', { number: 3 }); } },
  { value: 'dorm4', get label() { return t('ads.sell.placeDorm', { number: 4 }); } },
  { value: 'dorm5', get label() { return t('ads.sell.placeDorm', { number: 5 }); } },
];

export const conditionLabel = (value: ItemCondition | null | undefined) => ITEM_CONDITIONS.find((item) => item.value === value)?.label ?? null;
export const placeLabel = (value: MeetingPlace | null | undefined) => MEETING_PLACES.find((item) => item.value === value)?.label ?? null;

// «Электроника · Фото и видео» (у «Другого» — только «Другое»)
export function categoryLabel(category: ItemCategory | null | undefined, sub: string | null | undefined = null): string | null {
  const found = ITEM_CATEGORIES.find((item) => item.value === category);
  if (!found) return null;
  const subLabel = found.subs.find((item) => item.value === sub)?.label;
  return subLabel ? `${found.label} · ${subLabel}` : found.label;
}

export const SELL_TITLE_MAX = 60;
export const SELL_DESCRIPTION_MAX = 3000;
export const SELL_PHOTOS_MAX = 10;
export const SELL_PRICE_DIGITS = 9;

// Из того, что набрано в поле цены, оставляем только цифры (без ведущих нулей, не больше 9 знаков)
export const digitsOf = (text: string): string => text.replace(/\D/g, '').replace(/^0+/, '').slice(0, SELL_PRICE_DIGITS);

// «1200» → «1 200»
export const groupDigits = (digits: string): string => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export type SellDraft = {
  photos: string[];
  title: string;
  price: string;
  negotiable: boolean;
  category: ItemCategory | null;
  subcategory: string | null;
  condition: ItemCondition | null;
  place: MeetingPlace | null;
  // Телефон для связи (10 цифр без +7) и мессенджеры на этом номере
  phone: string;
  messengers: Messenger[];
  description: string;
};

export const emptySellDraft = (): SellDraft => ({ photos: [], title: '', price: '', negotiable: false, category: null, subcategory: null, condition: null, place: null, phone: '', messengers: [], description: '' });

// «Опубликовать» доступна, когда есть название, цена (или «Договорная») и категория
export const isSellReady = (draft: SellDraft): boolean =>
  draft.title.trim() !== '' && (draft.negotiable || Number(draft.price) > 0) && draft.category !== null;

// Что-то уже заполнено — при выходе спрашиваем, не потеряются ли данные
export const isSellTouched = (draft: SellDraft): boolean =>
  draft.photos.length > 0 || draft.title.trim() !== '' || draft.price !== '' || draft.negotiable || draft.category !== null || draft.condition !== null || draft.place !== null || draft.phone !== '' || draft.messengers.length > 0 || draft.description.trim() !== '';

// Переставить фото: from → to (остальные сдвигаются)
export function movePhoto<T>(list: readonly T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= list.length) return [...list];
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(next.length, to)), 0, item as T);
  return next;
}
