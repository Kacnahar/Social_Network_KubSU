import { useEffect, useMemo, useRef } from 'react';

type Options<P, S> = {
  // Отправка изменения на сервер; возвращает состояние, подтверждённое сервером
  send: (patch: P) => Promise<S>;
  // Как склеить ещё не отправленные изменения (позднее важнее)
  merge: (older: P, newer: P) => P;
  // Всё отправлено и нового выбора нет: показать ответ сервера
  onSaved: (saved: S) => void;
  // Сервер не сохранил: вернуть последнее подтверждённое состояние (null — подтверждённого ещё не было)
  onError: (error: unknown, confirmed: S | null) => void;
};

export type LatestSaver<P, S> = {
  push: (patch: P) => void;
  // Состояние, подтверждённое сервером (после загрузки экрана)
  confirm: (state: S) => void;
};

// Сохранение «побеждает последний»: пока запрос в пути, помним только свежий выбор и шлём его
// сразу после текущего. Так сервер всегда заканчивает последним значением, а устаревший ответ
// не перетирает свежий выбор на экране.
export function createLatestSaver<P, S>(options: () => Options<P, S>): LatestSaver<P, S> {
  let confirmed: S | null = null;
  let pending: { patch: P } | null = null;
  let inFlight = false;

  const run = async (patch: P): Promise<void> => {
    inFlight = true;
    try {
      const saved = await options().send(patch);
      confirmed = saved;
      if (pending) {
        const next = pending.patch;
        pending = null;
        return await run(next);
      }
      inFlight = false;
      options().onSaved(saved);
    } catch (error) {
      pending = null;
      inFlight = false;
      options().onError(error, confirmed);
    }
  };

  return {
    push: (patch) => {
      if (inFlight) pending = { patch: pending ? options().merge(pending.patch, patch) : patch };
      else void run(patch);
    },
    confirm: (state) => {
      if (!inFlight) confirmed = state;
    },
  };
}

export function useLatestSave<P, S>(options: Options<P, S>): LatestSaver<P, S> {
  const ref = useRef(options);
  useEffect(() => {
    ref.current = options;
  });
  return useMemo(() => createLatestSaver<P, S>(() => ref.current), []);
}
