import { describe, expect, it } from 'vitest';
import { asksAudienceIn, countActive, groupLeaves, groupState, groupSummary, multiSummary, toggleGroup, toggleLeaf, type FilterGroup, emptyFilters, filterCategoryOf, newAdCategoryOf, selectCategory, showCountText, type AdFilters } from './adFilters';

// Сами фильтры применяет сервер; их проверки — packages/shared/src/ads/filters.test.ts и серверный ads.test.ts

describe('фильтры «Объявлений»', () => {
  it('повторное нажатие на выбранную категорию снимает выбор; фильтры прошлой категории сбрасываются, общие остаются', () => {
    const base = { ...emptyFilters(), category: 'items' as const, condition: ['new' as const], priceTo: '5000', withPhoto: true };
    expect(selectCategory(base, 'items').category).toBeNull();
    const next = selectCategory(base, 'housing');
    expect(next.category).toBe('housing');
    expect(next.condition).toEqual([]);
    expect([next.priceTo, next.withPhoto]).toEqual(['5000', true]);
  });

  it('число активных фильтров', () => {
    expect(countActive({ ...emptyFilters(), category: 'items', priceFrom: '1', priceTo: '9', condition: ['new'], withPhoto: true })).toBe(4);
    expect(countActive({ ...emptyFilters(), category: 'housing', amenities: ['wifi', 'ac'], areaFrom: '10' })).toBe(3);
  });

  it('связь с «+» и каталогом; подпись кнопки', () => {
    expect([filterCategoryOf('buy'), filterCategoryOf('sell'), filterCategoryOf('rent'), filterCategoryOf('services'), filterCategoryOf(null)]).toEqual(['items', 'items', 'housing', 'services', null]);
    expect([newAdCategoryOf('items'), newAdCategoryOf('housing'), newAdCategoryOf(null)]).toEqual(['sell', 'rent', null]);
    expect([showCountText(1), showCountText(3), showCountText(5), showCountText(11), showCountText(0)]).toEqual(['Показать 1 объявление', 'Показать 3 объявления', 'Показать 5 объявлений', 'Показать 11 объявлений', 'Показать 0 объявлений']);
  });

  it('«Для кого» спрашиваем, только если выбрана учёба или красота', () => {
    expect(asksAudienceIn(['it|2'])).toBe(false);
    expect(asksAudienceIn(['it|2', 'beauty|0'])).toBe(true);
  });

  it('разделы: квадратик раздела выбирает и снимает все пункты, при части — «—»', () => {
    const study: FilterGroup = { value: 'study', label: 'Учёба', subs: [{ value: '0', label: 'Репетиторство' }, { value: '1', label: 'Переводы' }] };
    const other: FilterGroup = { value: 'other', label: 'Другое', subs: [] };
    expect(groupLeaves(study)).toEqual(['study|0', 'study|1']);
    expect(groupLeaves(other)).toEqual(['other|']);
    expect(groupState(study, [])).toBe('off');
    expect(groupState(study, ['study|0'])).toBe('partial');
    expect(groupState(study, ['study|0', 'study|1'])).toBe('on');
    expect(toggleGroup(study, [])).toEqual(['study|0', 'study|1']);
    expect(toggleGroup(study, ['study|0'])).toEqual(['study|0', 'study|1']);
    expect(toggleGroup(study, ['study|0', 'study|1', 'beauty|0'])).toEqual(['beauty|0']);
    expect(toggleLeaf('study|0', ['study|0'])).toEqual([]);
    expect(toggleLeaf('study|1', ['study|0'])).toEqual(['study|0', 'study|1']);
    expect(groupState(other, ['other|'])).toBe('on');
  });

  it('подпись закрытой строки: «Учёба, Красота» или «Выбрано: N»', () => {
    const groups: FilterGroup[] = [
      { value: 'study', label: 'Учёба', subs: [{ value: '0', label: 'Репетиторство' }, { value: '1', label: 'Переводы' }] },
      { value: 'beauty', label: 'Красота', subs: [{ value: '0', label: 'Маникюр' }, { value: '1', label: 'Стрижки' }] },
      { value: 'other', label: 'Другое', subs: [] },
    ];
    expect(groupSummary(groups, [])).toBeNull();
    expect(groupSummary(groups, ['study|0', 'study|1', 'beauty|0', 'beauty|1'])).toBe('Учёба, Красота');
    expect(groupSummary(groups, ['study|0'])).toBe('Репетиторство');
    expect(groupSummary(groups, ['study|0', 'beauty|1'])).toBe('Репетиторство, Стрижки');
    expect(groupSummary(groups, ['study|0', 'study|1', 'beauty|0', 'other|'])).toBe('Выбрано: 4');
    expect(multiSummary(['Квартира', 'Комната'])).toBe('Квартира, Комната');
    expect(multiSummary(['А', 'Б', 'В'])).toBe('Выбрано: 3');
    expect(multiSummary([])).toBeNull();
  });
});
