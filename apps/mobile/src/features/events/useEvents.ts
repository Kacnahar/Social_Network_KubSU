import type { EventCategory, EventItem } from '@app/shared';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { getEvents } from './api';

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
