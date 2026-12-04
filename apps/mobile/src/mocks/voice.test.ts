import { describe, expect, it } from 'vitest';
import { checkVoiceNick, formatCountdown, formatRemaining, randomNick, voiceState } from './voice';

const at = (h: number, m: number) => new Date(2026, 11, 1, h, m, 0);

describe('Войс: расписание по времени', () => {
  it('до начала закрыто, внутри сессии открыто, после — закончилось до завтра', () => {
    expect(voiceState(at(18, 0), 'auto').status).toBe('closed');
    expect(voiceState(at(19, 0), 'auto').status).toBe('open');
    expect(voiceState(at(20, 29), 'auto').status).toBe('open');
    const ended = voiceState(at(20, 30), 'auto');
    expect(ended.status).toBe('ended');
    expect(ended.startsAt.getDate()).toBe(2);
  });

  it('моки «открыто» и «закрыто» дают нужное состояние', () => {
    expect(voiceState(new Date(), 'open')).toMatchObject({ status: 'open', online: 128 });
    expect(voiceState(new Date(), 'closed').status).toBe('closed');
  });
});

describe('Войс: время и ник', () => {
  it('форматирует остаток и обратный отсчёт', () => {
    expect(formatRemaining((47 * 60 + 12) * 1000)).toBe('47:12');
    expect(formatRemaining((3600 + 5 * 60 + 9) * 1000)).toBe('1:05:09');
    expect(formatCountdown((14 * 60 + 32) * 1000)).toBe('00:14:32');
  });

  it('ник: длина и символы', () => {
    expect(checkVoiceNick('Тихий лис')).toBeNull();
    expect(checkVoiceNick('ab')).not.toBeNull();
    expect(checkVoiceNick('a'.repeat(21))).not.toBeNull();
    expect(checkVoiceNick('ник!')).not.toBeNull();
  });

  it('случайный ник всегда подходит под правила и согласован по роду', () => {
    for (let i = 0; i < 50; i += 1) expect(checkVoiceNick(randomNick())).toBeNull();
    expect(randomNick(() => 0)).toBe('Тихий лис');
    expect(randomNick(() => 0.15)).toBe('Весёлая сова');
  });
});
