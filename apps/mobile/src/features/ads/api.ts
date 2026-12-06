// Модуль «Объявления»: запросы к серверу (/v1/ads) и перевод ответа сервера в вид объявления на экране (Ad)
import { adSchema, adStatsSchema, adsPageSchema, myAdsPageSchema, okResponseSchema, type AdData, type AdSortId, type AdStats, type AdStatsPeriod, type AdStatsTotals, type SaveAdRequest } from '@app/shared';
import { mediaUrl, request, uploadMedia } from '../../lib/api';
import { readPhoto } from '../../lib/photo';
import type { AdFilters } from './adFilters';
import { countActive } from './adFilters';
import type { Ad } from './ads';
import { formatPhone } from './contact';
import type { JobDetails } from './job';
import type { RentDetails } from './rent';
import { districtLabel } from './rent';
import type { ItemCategory, ItemCondition, MeetingPlace } from './sell';
import type { ServiceDetails } from './service';

const id = encodeURIComponent;

// Вид объявления на экране. Раздел и тип нужны старым частям экрана (карточка, подписи, цена)
export function toAd(data: AdData): Ad {
  const base = {
    adId: data.adId,
    title: data.title,
    description: data.description,
    price: data.price,
    district: null as string | null,
    rentTerm: null as Ad['rentTerm'],
    photos: data.photos.map((photo) => mediaUrl(photo.url) as string),
    photoIds: data.photos.map((photo) => photo.mediaId),
    author: {
      profileId: data.author.profileId,
      displayName: data.author.displayName,
      avatarUrl: mediaUrl(data.author.avatarUrl),
      since: data.author.since,
      adCount: data.author.adCount,
    },
    createdAt: data.createdAt,
    expiresAt: data.expiresAt,
    mine: data.mine,
    canEdit: data.canEdit,
    canMessage: data.canMessage,
    favorite: data.favorite,
    phone: data.contact.phone ? formatPhone(data.contact.phone) : null,
    messengers: data.contact.messengers,
  };
  if (data.type === 'item') {
    const details = data.details as Extract<SaveAdRequest, { type: 'item' }>['details'];
    return {
      ...base,
      section: 'ads',
      kind: 'sell',
      itemCategory: details.itemCategory as ItemCategory,
      itemSubcategory: details.itemSubcategory,
      condition: details.condition as ItemCondition | null,
      meetingPlace: details.meetingPlace as MeetingPlace | null,
    };
  }
  if (data.type === 'rent') {
    const details = data.details as RentDetails;
    // На карточке: район, а если его нет, то адрес
    return { ...base, section: 'ads', kind: 'rent', district: districtLabel(details.district) ?? details.address, rentTerm: details.term === 'daily' ? 'daily' : 'monthly', rentDetails: details };
  }
  if (data.type === 'service') return { ...base, section: 'services', kind: null, serviceDetails: data.details as ServiceDetails };
  return { ...base, section: 'jobs', kind: null, jobDetails: data.details as JobDetails };
}

export type AdsQuery = { filters: AdFilters; query: string; sort: AdSortId; offset?: number; limit?: number; authorId?: string };

const listPath = ({ filters, query, sort, offset = 0, limit, authorId }: AdsQuery) => {
  const params = new URLSearchParams({ sort, offset: String(offset) });
  if (limit !== undefined) params.set('limit', String(limit));
  if (query.trim() !== '') params.set('q', query.trim());
  // Фильтры уходят одной строкой JSON; без включённых фильтров не отправляем вовсе
  if (countActive(filters) > 0 || filters.category !== null) params.set('filters', JSON.stringify(filters));
  if (authorId) params.set('authorId', authorId);
  return `/ads?${params.toString()}`;
};

export const getAds = async (token: string, query: AdsQuery): Promise<{ ads: Ad[]; total: number; nextOffset: number | null }> => {
  const page = await request(listPath(query), adsPageSchema, { token });
  return { ads: page.ads.map(toAd), total: page.total, nextOffset: page.nextOffset };
};

// Только число подходящих объявлений (кнопка «Показать N объявлений»)
export const countAds = (token: string, query: Omit<AdsQuery, 'limit' | 'offset'>): Promise<number> =>
  request(listPath({ ...query, limit: 0 }), adsPageSchema, { token }).then((page) => page.total);

export const getAd = (token: string, adId: string): Promise<Ad> => request(`/ads/${id(adId)}`, adSchema, { token }).then(toAd);

export const createAd = (token: string, body: SaveAdRequest): Promise<Ad> => request('/ads', adSchema, { method: 'POST', token, body }).then(toAd);

export const updateAd = (token: string, adId: string, body: SaveAdRequest): Promise<Ad> => request(`/ads/${id(adId)}`, adSchema, { method: 'PUT', token, body }).then(toAd);

export const renewAd = (token: string, adId: string): Promise<Ad> => request(`/ads/${id(adId)}/renew`, adSchema, { method: 'POST', token }).then(toAd);

export const deleteAd = (token: string, adId: string) => request(`/ads/${id(adId)}`, okResponseSchema, { method: 'DELETE', token });

// ♡ — добавить в избранное или убрать
export const setFavorite = (token: string, adId: string, on: boolean) => request(`/ads/${id(adId)}/favorite`, okResponseSchema, { method: on ? 'PUT' : 'DELETE', token });

// «Избранное» — по 20, новые сверху
export const getFavorites = async (token: string, offset: number): Promise<{ ads: Ad[]; nextOffset: number | null }> => {
  const page = await request(`/ads/favorites?offset=${offset}`, adsPageSchema, { token });
  return { ads: page.ads.map(toAd), nextOffset: page.nextOffset };
};

// «Мои объявления» — все мои (и с вышедшим сроком) с короткой статистикой
export const getMyAds = async (token: string, offset: number): Promise<{ items: { ad: Ad; stats: AdStatsTotals }[]; nextOffset: number | null }> => {
  const page = await request(`/ads/mine?offset=${offset}`, myAdsPageSchema, { token });
  return { items: page.items.map((item) => ({ ad: toAd(item.ad), stats: item.stats })), nextOffset: page.nextOffset };
};

// Статистика объявления (только автору): за всё время и по дням за 7 или 30 дней
export const getAdStats = (token: string, adId: string, days: AdStatsPeriod): Promise<AdStats> => request(`/ads/${id(adId)}/stats?days=${days}`, adStatsSchema, { token });

// Фото объявления: уже загруженные (адрес совпадает с фото объявления) не грузим заново, новые — загружаем по порядку
export async function photoIdsFor(token: string, photos: readonly string[], existing: Ad | null): Promise<string[]> {
  const known = new Map((existing?.photos ?? []).map((url, index) => [url, existing?.photoIds?.[index]] as const));
  const ids: string[] = [];
  for (const uri of photos) {
    const already = known.get(uri);
    ids.push(already ?? (await uploadMedia(token, 'ad', await readPhoto(uri))).mediaId);
  }
  return ids;
}
