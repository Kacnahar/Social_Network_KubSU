import type { StoryTextBg } from '@app/shared';

// Фоны текстовой истории: спокойные монохромные и пастельные цвета. Это цвета содержимого истории, а не интерфейса,
// поэтому они лежат здесь, а не в теме; в истории видны одинаково в светлой и тёмной теме.
export const STORY_BG_COLORS: Record<StoryTextBg, string> = {
  ink: '#1C1F26',
  sand: '#E8DFCB',
  sage: '#CFE0D2',
  sky: '#CBDDF0',
  rose: '#F0D4D8',
};

export const STORY_BG_ORDER: readonly StoryTextBg[] = ['ink', 'sand', 'sage', 'sky', 'rose'];

// Следующий фон по кругу (по тапу на кружок)
export const nextStoryBg = (current: StoryTextBg): StoryTextBg => STORY_BG_ORDER[(STORY_BG_ORDER.indexOf(current) + 1) % STORY_BG_ORDER.length] as StoryTextBg;

// Цвет текста на фоне: светлый на тёмном, тёмный на пастельном
export const storyTextColor = (bg: StoryTextBg): string => (bg === 'ink' ? '#FFFFFF' : '#1C1F26');
