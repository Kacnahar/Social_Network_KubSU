// Поиск по переписке (как в Telegram): запрос к серверу с паузой после ввода, «3 из 12», переход стрелками.
// Здесь только логика; поле в шапке, подсветка и панель со стрелками — в ChatScreen.tsx и MessageBubble.tsx
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MessageSearchMatch } from '@app/shared';
import { searchMessages } from './api';

// Пауза после последней буквы, прежде чем спросить сервер
export const CHAT_SEARCH_DELAY_MS = 350;

export type HighlightPart = { text: string; match: boolean };

// Разбить текст на куски «совпадение / не совпадение» без учёта регистра — для подсветки найденного
export function highlightParts(text: string, query: string): HighlightPart[] {
  const needle = query.trim().toLocaleLowerCase();
  const haystack = text.toLocaleLowerCase();
  // У редких букв строчная форма другой длины — тогда без подсветки, чтобы не сдвинуть куски
  if (!needle || haystack.length !== text.length) return [{ text, match: false }];
  const parts: HighlightPart[] = [];
  let from = 0;
  for (let at = haystack.indexOf(needle); at !== -1; at = haystack.indexOf(needle, at + needle.length)) {
    if (at > from) parts.push({ text: text.slice(from, at), match: false });
    parts.push({ text: text.slice(at, at + needle.length), match: true });
    from = at + needle.length;
  }
  if (from < text.length) parts.push({ text: text.slice(from), match: false });
  return parts.length > 0 ? parts : [{ text, match: false }];
}

export type ChatSearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; matches: MessageSearchMatch[]; total: number }
  | { status: 'error'; message: string };

// «3 из 12»: номер считается от самого нового совпадения (1 — последнее сообщение)
export function useChatSearch(token: string, conversationId: string | null, fail: (caught: unknown) => Promise<string | null>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [state, setState] = useState<ChatSearchState>({ status: 'idle' });
  const [index, setIndex] = useState(0);
  const seq = useRef(0);

  useEffect(() => {
    const q = query.trim();
    const mine = (seq.current += 1);
    if (!open || !conversationId || !q) {
      setState({ status: 'idle' });
      return;
    }
    setState({ status: 'loading' });
    const timer = setTimeout(() => {
      searchMessages(token, conversationId, q)
        .then((found) => {
          if (seq.current !== mine) return;
          setIndex(0);
          setState({ status: 'ready', matches: found.matches, total: found.total });
        })
        .catch(async (caught: unknown) => {
          const message = await fail(caught);
          if (seq.current === mine && message !== null) setState({ status: 'error', message });
        });
    }, CHAT_SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [open, query, conversationId, token, fail]);

  const matches = state.status === 'ready' ? state.matches : [];
  // Стрелка вверх — к более старому совпадению, вниз — к более новому
  const older = useCallback(() => setIndex((current) => Math.min(current + 1, matches.length - 1)), [matches.length]);
  const newer = useCallback(() => setIndex((current) => Math.max(current - 1, 0)), []);
  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
  }, []);

  return {
    open,
    start: () => setOpen(true),
    close,
    query,
    setQuery,
    state,
    index,
    current: matches[index] ?? null,
    canOlder: index < matches.length - 1,
    canNewer: index > 0,
    older,
    newer,
    // Подсвечивать в сообщениях — только когда есть ответ сервера на этот запрос
    highlight: state.status === 'ready' && state.total > 0 ? query.trim() : '',
  };
}
