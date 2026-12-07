import type { EventCategory, EventItem } from '@app/shared';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { getEvent, getEvents } from './api';

export type EventsState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; events: EventItem[] };

// Афиша с сервера: фильтр по категории и поиск (с короткой паузой, чтобы не слать запрос на каждую букву); обновляется при возврате на экран
export function useEvents(category: EventCategory | null, query: string) {
  const fail = useFail();
  const { token } = useSignedIn();
  const [state, setState] = useState<EventsState>({ status: 'loading' });
  const generation = useRef(0);

  const load = useCallback(
    async (q: string, quiet = false) => {
      const mine = (generation.current += 1);
      if (!quiet) setState((current) => (current.status === 'ready' ? current : { status: 'loading' }));
      try {
        const { events } = await getEvents(token, { category, q });
        if (mine === generation.current) setState({ status: 'ready', events });
      } catch (caught) {
        const message = await fail(caught);
        if (message !== null && mine === generation.current) setState({ status: 'error', message });
      }
    },
    [token, category, fail],
  );

  // Поиск: ждём 250 мс после последней буквы
  useEffect(() => {
    const timer = setTimeout(() => void load(query), query === '' ? 0 : 250);
    return () => clearTimeout(timer);
  }, [query, load]);

  useFocusEffect(
    useCallback(() => {
      void load(query, true);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [load]),
  );

  // Обновить одно событие после «Пойду» без перезагрузки списка
  const replace = useCallback((event: EventItem) => {
    setState((current) => (current.status === 'ready' ? { status: 'ready', events: current.events.map((item) => (item.eventId === event.eventId ? event : item)) } : current));
  }, []);

  return { state, replace, retry: () => void load(query) };
}

// Поиск событий для общего поиска Каталога: спрашивает сервер с паузой 300 мс; пустой запрос — пустой список
export function useEventsSearch(query: string): EventItem[] {
  const { token } = useSignedIn();
  const [found, setFound] = useState<EventItem[]>([]);
  const words = query.trim();
  useEffect(() => {
    if (words === '') {
      setFound([]);
      return;
    }
    let alive = true;
    const timer = setTimeout(() => {
      getEvents(token, { q: words })
        .then(({ events }) => alive && setFound(events))
        .catch(() => alive && setFound([]));
    }, 300);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [token, words]);
  return found;
}

// Окно события по ссылке (?eventId=): сначала ищем в загруженном списке, а если там нет (прошедшее или список
// ещё не тот) — спрашиваем сервер. Событие удалено — «Событие не найдено» и окно не открывается
export function useOpenedEvent(openId: string | null, state: EventsState, onMissing: (message: string) => void) {
  const { token } = useSignedIn();
  const fail = useFail();
  const [fetched, setFetched] = useState<EventItem | null>(null);
  const fromList = state.status === 'ready' && openId ? (state.events.find((item) => item.eventId === openId) ?? null) : null;
  const missingRef = useRef(onMissing);
  missingRef.current = onMissing;

  useEffect(() => {
    if (!openId || state.status === 'loading' || fromList || fetched?.eventId === openId) return;
    let alive = true;
    getEvent(token, openId)
      .then(({ event }) => alive && setFetched(event))
      .catch(async (caught) => {
        const message = await fail(caught);
        if (alive && message !== null) missingRef.current(message);
      });
    return () => {
      alive = false;
    };
  }, [openId, state.status, fromList, fetched?.eventId, token, fail]);

  const opened = fromList ?? (fetched && fetched.eventId === openId ? fetched : null);
  // После «Пойду» / «Напомнить» обновляем и копию, взятую по ссылке
  const update = useCallback((event: EventItem) => setFetched((current) => (current?.eventId === event.eventId ? event : current)), []);
  return { opened, update };
}
