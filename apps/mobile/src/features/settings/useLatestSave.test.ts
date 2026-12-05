import { describe, expect, it, vi } from 'vitest';
import { createLatestSaver } from './useLatestSave';

type Patch = { v?: number; w?: number };
const merge = (a: Patch, b: Patch): Patch => ({ ...a, ...b });

function setup(failOn: number[] = []) {
  const sent: Patch[] = [];
  const resolvers: (() => void)[] = [];
  let server: Patch = {};
  const onSaved = vi.fn();
  const onError = vi.fn();
  const saver = createLatestSaver<Patch, Patch>(() => ({
    send: (patch) =>
      new Promise((resolve, reject) => {
        sent.push(patch);
        const n = sent.length;
        resolvers.push(() => {
          if (failOn.includes(n)) return reject(new Error('fail'));
          server = { ...server, ...patch };
          resolve(server);
        });
      }),
    merge,
    onSaved,
    onError,
  }));
  const flush = async () => {
    resolvers.shift()?.();
    await new Promise((r) => setTimeout(r, 0));
  };
  return { saver, sent, flush, onSaved, onError, server: () => server };
}

describe('createLatestSaver', () => {
  it('быстрые нажатия: сервер заканчивает последним значением', async () => {
    const s = setup();
    for (const v of [1, 2, 3, 4, 5]) s.saver.push({ v });
    expect(s.sent).toEqual([{ v: 1 }]);
    await s.flush();
    expect(s.sent).toEqual([{ v: 1 }, { v: 5 }]);
    expect(s.onSaved).not.toHaveBeenCalled();
    await s.flush();
    expect(s.server()).toEqual({ v: 5 });
    expect(s.onSaved).toHaveBeenCalledTimes(1);
  });

  it('склеивает разные поля', async () => {
    const s = setup();
    s.saver.push({ v: 1 });
    s.saver.push({ v: 2 });
    s.saver.push({ w: 9 });
    await s.flush();
    expect(s.sent[1]).toEqual({ v: 2, w: 9 });
  });

  it('ошибка возвращает последнее подтверждённое', async () => {
    const s = setup([2]);
    s.saver.confirm({ v: 0 });
    s.saver.push({ v: 1 });
    s.saver.push({ v: 2 });
    await s.flush();
    await s.flush();
    expect(s.onError).toHaveBeenCalledWith(expect.any(Error), { v: 1 });
  });
});
