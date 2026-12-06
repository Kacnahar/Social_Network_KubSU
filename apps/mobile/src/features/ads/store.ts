// Объявления на экране: всё берётся с сервера (api.ts). Здесь — загрузка списка по страницам, число для
// «Показать N объявлений», поиск для Каталога, одно объявление и действия (опубликовать, изменить, удалить, продлить).
// После любого изменения открытые списки перезагружаются сами.

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { AdSortId, AdStats, AdStatsPeriod, AdStatsTotals, SaveAdRequest } from '@app/shared';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import type { AdFilters } from './adFilters';
import type { Ad } from './ads';
import * as api from './api';

// Последняя известная копия объявлений: страница открывается сразу, пока свежая копия едет с сервера
const known = new Map<string, Ad>();
let version = 0;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const changed = () => {
  version += 1;
  listeners.forEach((listener) => listener());
};
// Что-то поменялось (♡, публикация, удаление): открытые списки и страницы перечитываются
export const adsChanged = changed;
const useVersion = () => useSyncExternalStore(subscribe, () => version, () => version);
const remember = (ads: readonly Ad[]) => ads.forEach((ad) => known.set(ad.adId, ad));

type ListState = { ads: Ad[]; total: number; nextOffset: number | null; loading: boolean; loadingMore: boolean; error: string | null };
const EMPTY: ListState = { ads: [], total: 0, nextOffset: null, loading: true, loadingMore: false, error: null };

// Список «Объявлений» с фильтрами, поиском и сортировкой — по 20, «loadMore» подгружает следующие
export function useAdsList(filters: AdFilters, query: string, sort: AdSortId) {
  const { token } = useSignedIn();
  const fail = useFail();
  const current = useVersion();
  const [state, setState] = useState<ListState>(EMPTY);
  const request = useRef(0);
  const key = JSON.stringify({ filters, query: query.trim(), sort });

  const load = useCallback(
    (offset: number) => {
      const ticket = ++request.current;
      setState((previous) => (offset === 0 ? { ...previous, loading: true, error: null } : { ...previous, loadingMore: true }));
      api
        .getAds(token, { filters, query, sort, offset })
        .then((page) => {
          if (ticket !== request.current) return;
          remember(page.ads);
          setState((previous) => ({
            ads: offset === 0 ? page.ads : [...previous.ads, ...page.ads.filter((ad) => !previous.ads.some((item) => item.adId === ad.adId))],
            total: page.total,
            nextOffset: page.nextOffset,
            loading: false,
            loadingMore: false,
            error: null,
          }));
        })
        .catch(async (caught: unknown) => {
          const text = await fail(caught);
          if (ticket === request.current) setState((previous) => ({ ...previous, loading: false, loadingMore: false, error: text }));
        });
    },
    // key заменяет filters, query и sort: объект фильтров каждый раз новый
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [token, key, fail],
  );

  // Поиск ждёт паузы в наборе (300 мс), остальное — сразу
  useEffect(() => {
    const timer = setTimeout(() => load(0), query.trim() === '' ? 0 : 300);
    return () => clearTimeout(timer);
  }, [load, current, query]);

  const loadMore = () => {
    if (state.nextOffset !== null && !state.loading && !state.loadingMore) load(state.nextOffset);
  };
  return { ...state, loadMore, reload: () => load(0) };
}

// Сколько объявлений подойдёт под фильтры — для кнопки «Показать N объявлений» (null — ещё считаем)
export function useAdsCount(filters: AdFilters, query: string, enabled: boolean): number | null {
  const { token } = useSignedIn();
  const current = useVersion();
  const [count, setCount] = useState<number | null>(null);
  const key = JSON.stringify(filters);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    const timer = setTimeout(() => {
      api
        .countAds(token, { filters, query, sort: 'new' })
        .then((total) => alive && setCount(total))
        .catch(() => alive && setCount(null));
    }, 250);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, key, query, enabled, current]);
  return count;
}

// Поиск объявлений для общего поиска Каталога (пустой запрос — пустой список)
export function useAdsSearch(query: string): Ad[] {
  const { token } = useSignedIn();
  const [ads, setAds] = useState<Ad[]>([]);
  const words = query.trim();
  useEffect(() => {
    if (words === '') {
      setAds([]);
      return;
    }
    let alive = true;
    const timer = setTimeout(() => {
      api
        .getAds(token, { filters: emptyFiltersForSearch, query: words, sort: 'new', limit: 20 })
        .then((page) => {
          if (!alive) return;
          remember(page.ads);
          setAds(page.ads);
        })
        .catch(() => alive && setAds([]));
    }, 300);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [token, words]);
  return ads;
}
// Без фильтров: api.ts не отправляет их, если ничего не включено и категория не выбрана
const emptyFiltersForSearch = { category: null } as unknown as AdFilters;

// Одно объявление: сразу из последней копии (если была), затем свежее с сервера. missing — объявления нет (удалено, срок вышел)
export function useAd(adId: string | undefined) {
  const { token } = useSignedIn();
  const fail = useFail();
  const current = useVersion();
  const [ad, setAd] = useState<Ad | null>(() => (adId ? (known.get(adId) ?? null) : null));
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!adId) {
      setMissing(true);
      return;
    }
    let alive = true;
    api
      .getAd(token, adId)
      .then((fresh) => {
        if (!alive) return;
        known.set(fresh.adId, fresh);
        setAd(fresh);
        setMissing(false);
        setError(null);
      })
      .catch(async (caught: unknown) => {
        if (!alive) return;
        if (caught instanceof Error && 'code' in caught && (caught as { code: string }).code === 'not_found') {
          known.delete(adId);
          setAd(null);
          setMissing(true);
          return;
        }
        setError(await fail(caught));
      });
    return () => {
      alive = false;
    };
  }, [token, adId, current, fail]);
  return { ad, missing, error };
}

// Опубликовать или изменить, удалить, продлить. Ошибки — исключением (форма показывает текст или окно выбора контакта)
export function useAdActions() {
  const { token } = useSignedIn();
  return {
    // photos — адреса фото по порядку: уже загруженные остаются, новые загружаются
    save: async (body: { type: SaveAdRequest['type'] } & Record<string, unknown>, photos: readonly string[], existing: Ad | null): Promise<Ad> => {
      const photoMediaIds = await api.photoIdsFor(token, photos, existing);
      const full = { ...body, photoMediaIds } as unknown as SaveAdRequest;
      const saved = existing ? await api.updateAd(token, existing.adId, full) : await api.createAd(token, full);
      known.set(saved.adId, saved);
      changed();
      return saved;
    },
    remove: async (adId: string) => {
      await api.deleteAd(token, adId);
      known.delete(adId);
      changed();
    },
    renew: async (adId: string) => {
      const renewed = await api.renewAd(token, adId);
      known.set(renewed.adId, renewed);
      changed();
      return renewed;
    },
  };
}

// Список по страницам для «Избранного» и «Моих объявлений»: первая страница при открытии и после изменений, дальше — loadMore
function usePaged<T extends { adId: string }>(load: (token: string, offset: number) => Promise<{ items: T[]; nextOffset: number | null }>) {
  const { token } = useSignedIn();
  const fail = useFail();
  const current = useVersion();
  const [state, setState] = useState<{ items: T[]; nextOffset: number | null; loading: boolean; loadingMore: boolean; error: string | null }>({ items: [], nextOffset: null, loading: true, loadingMore: false, error: null });
  const request = useRef(0);
  const fetchPage = useCallback(
    (offset: number) => {
      const ticket = ++request.current;
      setState((previous) => (offset === 0 ? { ...previous, loading: true, error: null } : { ...previous, loadingMore: true }));
      load(token, offset)
        .then((page) => {
          if (ticket !== request.current) return;
          setState((previous) => ({
            items: offset === 0 ? page.items : [...previous.items, ...page.items.filter((item) => !previous.items.some((known) => known.adId === item.adId))],
            nextOffset: page.nextOffset,
            loading: false,
            loadingMore: false,
            error: null,
          }));
        })
        .catch(async (caught: unknown) => {
          const text = await fail(caught);
          if (ticket === request.current) setState((previous) => ({ ...previous, loading: false, loadingMore: false, error: text }));
        });
    },
    // load — одна и та же функция модуля для каждого вида списка
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [token, fail],
  );
  useEffect(() => fetchPage(0), [fetchPage, current]);
  return {
    ...state,
    loadMore: () => {
      if (state.nextOffset !== null && !state.loading && !state.loadingMore) fetchPage(state.nextOffset);
    },
    reload: () => fetchPage(0),
  };
}

const loadFavorites = async (token: string, offset: number) => {
  const page = await api.getFavorites(token, offset);
  remember(page.ads);
  return { items: page.ads, nextOffset: page.nextOffset };
};
const loadMine = async (token: string, offset: number) => {
  const page = await api.getMyAds(token, offset);
  remember(page.items.map((item) => item.ad));
  return { items: page.items.map((item) => ({ adId: item.ad.adId, ad: item.ad, stats: item.stats })), nextOffset: page.nextOffset };
};

// «Избранное»
export function useFavoriteAds() {
  const { items, ...rest } = usePaged(loadFavorites);
  return { ads: items, ...rest };
}

// «Мои объявления»: объявление и числа статистики
export function useMyAds(): { items: { adId: string; ad: Ad; stats: AdStatsTotals }[]; loading: boolean; loadingMore: boolean; error: string | null; loadMore: () => void; reload: () => void } {
  return usePaged(loadMine);
}

// Статистика объявления за 7 или 30 дней; при смене периода прежние числа видны, пока едут новые
export function useAdStats(adId: string | undefined, period: AdStatsPeriod) {
  const { token } = useSignedIn();
  const fail = useFail();
  const [stats, setStats] = useState<AdStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!adId) return;
    let alive = true;
    setLoading(true);
    api
      .getAdStats(token, adId, period)
      .then((fresh) => {
        if (!alive) return;
        setStats(fresh);
        setError(null);
        setLoading(false);
      })
      .catch(async (caught: unknown) => {
        const text = await fail(caught);
        if (!alive) return;
        setError(text);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [token, adId, period, attempt, fail]);
  return { stats, loading, error, retry: () => setAttempt((value) => value + 1) };
}
