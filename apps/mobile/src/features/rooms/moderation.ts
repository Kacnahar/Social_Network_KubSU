// Чистая логика модерации комнат: тексты и расчёт времени, чтобы проверять её тестами
import { KICK_BLOCK_HOURS, MUTE_MINUTES, voteIsPossible, votesNeeded, type VoteType } from '@app/shared';
import { t } from '../../i18n';
import { dateFormat } from '../../i18n/format';

// Сроки считаются при вызове, а не при загрузке файла: иначе язык запомнился бы навсегда
const kickFor = () => t('rooms.mod.hours', { count: KICK_BLOCK_HOURS });
const muteFor = () => t('rooms.mod.minutes', { count: MUTE_MINUTES });

export const noVotesText = () => t('rooms.mod.noVotes');
export const voteBusyHint = () => t('rooms.mod.voteBusy');

export function voteBannerText(type: VoteType, name: string | null): string {
  const who = name ?? t('rooms.mod.whoFallback');
  return type === 'kick' ? t('rooms.mod.bannerKick', { who, duration: kickFor() }) : t('rooms.mod.bannerMute', { who });
}

export function voteAboutMeText(type: VoteType): string {
  return type === 'kick' ? t('rooms.mod.aboutMeKick') : t('rooms.mod.aboutMeMute');
}

export function voteResultText(result: { type: VoteType; passed: boolean }, name: string | null): string {
  if (!result.passed) return noVotesText();
  if (result.type === 'kick') return t('rooms.mod.resultKick', { name: name ?? t('rooms.mod.resultKickFallback'), duration: kickFor() });
  return t('rooms.mod.resultMute', { name: name ?? t('rooms.mod.resultMuteFallback'), duration: muteFor() });
}

// Секунды округляем вверх: «0 с» не показываем, пока голосование ещё идёт
export function secondsLeft(untilIso: string, nowMs: number): number {
  return Math.max(0, Math.ceil((new Date(untilIso).getTime() - nowMs) / 1000));
}

export function minutesLeft(untilIso: string, nowMs: number): number {
  return Math.max(0, Math.ceil((new Date(untilIso).getTime() - nowMs) / 60_000));
}

export function isInFuture(untilIso: string | null, nowMs: number): boolean {
  return untilIso !== null && new Date(untilIso).getTime() > nowMs;
}

export function votesWord(count: number): string {
  return t('rooms.mod.votes', { count });
}

// Подсказка под кнопкой запуска голосования; possible — можно ли вообще его начать
export function voteHint(type: VoteType, participants: number): { text: string; possible: boolean } {
  if (!voteIsPossible(type, participants)) {
    return {
      text: type === 'kick' ? t('rooms.mod.tooFewKick') : t('rooms.mod.tooFewMute'),
      possible: false,
    };
  }
  const needed = votesNeeded(type, participants);
  if (type === 'kick') {
    return { text: t('rooms.mod.needKick', { votes: votesWord(needed), participants: t('rooms.mod.participants', { count: participants }) }), possible: true };
  }
  return { text: t('rooms.mod.needMute', { votes: votesWord(needed), duration: muteFor() }), possible: true };
}

export function kickButtonTitle(): string {
  return t('rooms.mod.kickButton', { duration: kickFor() });
}

const dayOptions: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' };
const clockOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };

// «23 ноября в 17:10»
export function formatBlockedUntil(untilIso: string): string {
  const date = new Date(untilIso);
  return t('rooms.mod.blockedUntil', { date: dateFormat(dayOptions).format(date), time: dateFormat(clockOptions).format(date) });
}
