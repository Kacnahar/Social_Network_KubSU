import { STORY_TEXT_BGS } from '@app/shared';
import { describe, expect, it } from 'vitest';
import { STORY_BG_COLORS, STORY_BG_ORDER, nextStoryBg, storyTextColor } from './storyBackgrounds';

describe('фоны текстовой истории', () => {
  it('пять цветов, по одному на каждый допустимый фон сервера', () => {
    expect([...STORY_BG_ORDER].sort()).toEqual([...STORY_TEXT_BGS].sort());
    for (const bg of STORY_TEXT_BGS) expect(STORY_BG_COLORS[bg]).toMatch(/^#[0-9A-F]{6}$/);
  });
  it('тап по кружку меняет фон по кругу', () => {
    let bg = STORY_BG_ORDER[0]!;
    const seen = [bg];
    for (let i = 0; i < 5; i += 1) {
      bg = nextStoryBg(bg);
      seen.push(bg);
    }
    expect(seen[5]).toBe(seen[0]);
    expect(new Set(seen.slice(0, 5)).size).toBe(5);
  });
  it('на тёмном фоне текст светлый, на пастельном тёмный', () => {
    expect(storyTextColor('ink')).toBe('#FFFFFF');
    expect(storyTextColor('sand')).toBe('#1C1F26');
  });
});
