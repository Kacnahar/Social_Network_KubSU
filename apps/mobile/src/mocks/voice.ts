import { checkNickname } from '@app/shared';
import { t } from '../i18n';
import { useSyncExternalStore } from 'react';

// Макет вкладки «Войс»: расписание, онлайн и состояние комнат — моки, без сервера и LiveKit.
// TODO backend: настоящее расписание и число онлайн придут с сервера комнат (его не трогаем)

// Сессия Войса: ежедневно с startHour:startMinute, длится durationMinutes. Длительность 60 / 90 / 120 минут — точное значение решим позже
export const VOICE_SESSION = { startHour: 19, startMinute: 0, durationMinutes: 90 } as const;

// КАК ПЕРЕКЛЮЧАТЬ СОСТОЯНИЕ ДЛЯ ПРОВЕРКИ: поменяйте значение ниже на 'open' (открыто), 'closed' (закрыто, до начала),
// 'ended' (сегодняшняя сессия закончилась) или 'auto' (по настоящему времени). В режиме разработки состояние можно листать
// прямо в приложении: нажмите на надпись «Закрыто» / таймер в левом верхнем углу вкладки «Войс».
export type VoiceMockMode = 'auto' | 'open' | 'closed' | 'ended';
const MODES: readonly VoiceMockMode[] = ['open', 'closed', 'ended', 'auto'];
let mode: VoiceMockMode = 'open';

const listeners = new Set<() => void>();
export const cycleVoiceMode = () => {
  mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length]!;
  listeners.forEach((listener) => listener());
};
export const useVoiceMode = (): VoiceMockMode =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => mode,
    () => mode,
  );

export const MOCK_ONLINE = 128;

export type VoiceState = {
  status: 'open' | 'closed' | 'ended';
  // Начало ближайшей (или текущей) сессии и её конец
  startsAt: Date;
  endsAt: Date;
  online: number;
};

const MIN = 60_000;
// Опорная точка моков: «открыто» — сессия началась 13 минут назад, «закрыто» — начнётся через 14 мин 32 с
const ANCHOR = Date.now();

const at = (base: Date, dayOffset: number) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + dayOffset, VOICE_SESSION.startHour, VOICE_SESSION.startMinute);

export function voiceState(now: Date, currentMode: VoiceMockMode): VoiceState {
  const length = VOICE_SESSION.durationMinutes * MIN;
  if (currentMode === 'open') {
    const startsAt = new Date(ANCHOR - 13 * MIN);
    return { status: 'open', startsAt, endsAt: new Date(startsAt.getTime() + length), online: MOCK_ONLINE };
  }
  if (currentMode === 'closed') {
    const startsAt = new Date(ANCHOR + 14 * MIN + 32_000);
    return { status: 'closed', startsAt, endsAt: new Date(startsAt.getTime() + length), online: 0 };
  }
  if (currentMode === 'ended') {
    const startsAt = at(now, 1);
    return { status: 'ended', startsAt, endsAt: new Date(startsAt.getTime() + length), online: 0 };
  }
  // По настоящему времени
  const today = at(now, 0);
  const todayEnd = new Date(today.getTime() + length);
  if (now < today) return { status: 'closed', startsAt: today, endsAt: todayEnd, online: 0 };
  if (now < todayEnd) return { status: 'open', startsAt: today, endsAt: todayEnd, online: MOCK_ONLINE };
  const tomorrow = at(now, 1);
  return { status: 'ended', startsAt: tomorrow, endsAt: new Date(tomorrow.getTime() + length), online: 0 };
}

const pad = (n: number) => String(n).padStart(2, '0');

// «47:12» (минуты:секунды), а если больше часа — «1:05:09»
export function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

// Обратный отсчёт «00:14:32»
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
}

export const formatClock = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

// ———— Ник в комнатах (хранится на устройстве, ключ voice.nickname) ————
export const NICK_MIN = 3;
export const NICK_MAX = 20;

// Правило то же, что на сервере (shared/checkNickname): буквы кириллицы и латиницы, цифры, «_», одиночные пробел и дефис внутри; 3–20 знаков.
// «Занято» для служебных слов говорит сервер, поэтому здесь reserved не считается ошибкой
export function checkVoiceNick(raw: string): string | null {
  const problem = checkNickname(raw);
  if (problem === 'too_short') return t('rooms.voiceNick.min', { min: NICK_MIN });
  if (problem === 'too_long') return t('rooms.voiceNick.max', { max: NICK_MAX });
  if (problem === 'bad_characters') return t('rooms.voiceNick.chars');
  return null;
}

const ANIMALS: readonly { name: string; gender: 'm' | 'f' }[] = [
  { name: 'лис', gender: 'm' }, { name: 'сова', gender: 'f' }, { name: 'ёж', gender: 'm' }, { name: 'выдра', gender: 'f' },
  { name: 'барсук', gender: 'm' }, { name: 'белка', gender: 'f' }, { name: 'волк', gender: 'm' }, { name: 'рысь', gender: 'f' },
  { name: 'енот', gender: 'm' }, { name: 'лань', gender: 'f' },
];
const ADJECTIVES: Record<'m' | 'f', readonly string[]> = {
  m: ['Тихий', 'Весёлый', 'Хитрый', 'Смелый', 'Добрый', 'Быстрый', 'Ночной', 'Мудрый'],
  f: ['Тихая', 'Весёлая', 'Хитрая', 'Смелая', 'Добрая', 'Быстрая', 'Ночная', 'Мудрая'],
};

// Случайный ник вида «Тихий лис»; random можно подменить в тестах
export function randomNick(random: () => number = Math.random): string {
  const animal = ANIMALS[Math.floor(random() * ANIMALS.length)]!;
  const list = ADJECTIVES[animal.gender];
  return `${list[Math.floor(random() * list.length)]!} ${animal.name}`;
}
