import { useSyncExternalStore } from 'react';
import { showToast } from '../../ui/toastStore';
import { t } from '../../i18n';
import type { Ad } from './ads';
import { setFavorite } from './api';
import { adsChanged } from './store';

// «Избранное» (♡ на странице объявления) хранит сервер. Здесь — мгновенный отклик: нажатие сразу меняет сердечко,
// запрос уходит следом; не получилось — сердечко возвращается и показывается уведомление
let pending = new Map<string, boolean>();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const set = (next: Map<string, boolean>) => {
  pending = next;
  listeners.forEach((listener) => listener());
};

export const useIsFavorite = (ad: Pick<Ad, 'adId' | 'favorite'>): boolean =>
  useSyncExternalStore(
    subscribe,
    () => pending.get(ad.adId) ?? ad.favorite === true,
    () => ad.favorite === true,
  );

export async function toggleFavorite(token: string, ad: Pick<Ad, 'adId' | 'favorite'>) {
  const now = !(pending.get(ad.adId) ?? ad.favorite === true);
  set(new Map(pending).set(ad.adId, now));
  try {
    await setFavorite(token, ad.adId, now);
    // Списки («Избранное», объявление) перечитываются — дальше правду показывает сервер
    adsChanged();
  } catch {
    const back = new Map(pending);
    back.delete(ad.adId);
    set(back);
    showToast(t('ads.favorites.failed'));
  }
}
