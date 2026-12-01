import { STORY_TEXT_FONTS } from '@app/shared';
import { describe, expect, it } from 'vitest';
import { INK_PALETTE, TEST_TRACKS, clampSize, hexToHsv, hsvToHex, isLight, newItemId, scaledFont, sliderToValue, textBackground, toFraction, valueToSlider } from './storyOverlay';

describe('редактор историй: цвета и доли', () => {
  it('в ряду 12 разных цветов', () => {
    expect(INK_PALETTE).toHaveLength(12);
    expect(new Set(INK_PALETTE).size).toBe(12);
  });
  it('цвет из тона, насыщенности и яркости и обратно', () => {
    expect(hsvToHex(0, 1, 1)).toBe('#FF0000');
    expect(hsvToHex(120, 1, 1)).toBe('#00FF00');
    expect(hsvToHex(240, 1, 1)).toBe('#0000FF');
    expect(hsvToHex(0, 0, 1)).toBe('#FFFFFF');
    expect(hsvToHex(0, 0, 0)).toBe('#000000');
    for (const hex of ['#FF3B30', '#34C759', '#5856D6']) {
      const { h, s, v } = hexToHsv(hex);
      expect(hsvToHex(h, s, v)).toBe(hex);
    }
  });
  it('подложка под текстом контрастна к цвету', () => {
    expect(isLight('#FFFFFF')).toBe(true);
    expect(isLight('#000000')).toBe(false);
    expect(textBackground('#FFFFFF', 'fill')).toBe('rgb(0,0,0)');
    expect(textBackground('#000000', 'soft')).toBe('rgba(255,255,255,0.5)');
    expect(textBackground('#FF0000', 'none')).toBeUndefined();
  });
  it('доли экрана, размер шрифта и ползунок', () => {
    expect(toFraction(180, 360)).toBe(0.5);
    expect(toFraction(10, 0)).toBe(0);
    expect(scaledFont(36, 720)).toBe(72);
    expect(clampSize(5)).toBe(12);
    expect(clampSize(500)).toBe(120);
    expect(sliderToValue(0.5, 10, 30)).toBe(20);
    expect(sliderToValue(2, 10, 30)).toBe(30);
    expect(valueToSlider(20, 10, 30)).toBe(0.5);
  });
  it('номера объектов разные; тестовых треков пять; шрифтов шесть', () => {
    expect(newItemId()).not.toBe(newItemId());
    expect(TEST_TRACKS).toHaveLength(5);
    expect(STORY_TEXT_FONTS).toHaveLength(6);
  });
});
