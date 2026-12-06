import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../../ui/BottomSheet';
import { Checkbox } from '../../ui/Checkbox';
import { radius, type, useColors } from '../../ui/theme';
import { asksAudienceIn, countActive, emptyFilters, FILTER_CATEGORIES, selectCategory, showCountText, TIME_TO_UNI_FILTERS, type AdFilters } from './adFilters';
import { useAdsCount } from './store';
import { Collapsible } from './Collapsible';
import { FloatingField } from './FloatingField';
import { FilterMultiRow, GroupedFilterRow } from './FilterChecks';
import { CheckLine, SectionLabel } from './FormParts';
import { type DistrictChoice, AMENITIES, AUDIENCES, DISTRICTS, HOUSING_TYPES, RENT_TERM_CHOICES, ROOMS_COUNTS } from './rent';
import { EMPLOYMENTS, JOB_EXPERIENCES, JOB_FIELDS, SCHEDULES, WORK_FORMATS, type JobSchedule } from './job';
import { digitsOf, groupDigits, ITEM_CATEGORIES, ITEM_CONDITIONS } from './sell';
import { EXPERIENCES, SERVICE_AUDIENCES, SERVICE_CATEGORIES, SERVICE_FORMATS, TIME_SLOTS, type Experience, type ServiceAudience, type TimeSlot } from './service';
import { t } from '../../i18n';

// Варианты без «Не указать»: в фильтре он не нужен
type Without<T extends string> = Exclude<T, 'skip'>;
const AUDIENCE_OPTIONS = SERVICE_AUDIENCES.filter((item) => item.value !== 'skip') as { value: Without<ServiceAudience>; label: string }[];
const EXPERIENCE_OPTIONS = EXPERIENCES.filter((item) => item.value !== 'skip') as { value: Without<Experience>; label: string }[];
const TIME_OPTIONS = TIME_SLOTS.filter((item) => item.value !== 'skip') as { value: Without<TimeSlot>; label: string; group: number }[];
const SCHEDULE_OPTIONS = SCHEDULES.filter((item) => item.value !== 'skip') as { value: Without<JobSchedule>; label: string; group: number }[];

// Районы для списка с чекбоксами: каждый район — раздел без пунктов (без «Не указать»)
const DISTRICT_GROUPS = DISTRICTS.filter((item) => item.value !== 'skip').map((item) => ({ value: item.value, label: item.label, subs: [] as { value: string; label: string }[] }));

// Окно «Фильтры»: выезжает снизу почти на весь экран (общий BottomSheet), закрывается свайпом вниз или нажатием на фон.
// Вверху категории плитками 2×2, потом общие фильтры (цена, район, «Только с фото») и плавно появляющиеся фильтры выбранной
// категории. Внизу закреплена кнопка «Показать N объявлений», число меняется на лету. Фильтры применяются кнопкой.
export function FilterSheet({ visible, filters, query, onApply, onClose }: { visible: boolean; filters: AdFilters; query: string; onApply: (filters: AdFilters) => void; onClose: () => void }) {
  const colors = useColors();
  const [draft, setDraft] = useState<AdFilters>(filters);

  useEffect(() => {
    if (visible) setDraft(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const set = (patch: Partial<AdFilters>) => setDraft((current) => ({ ...current, ...patch }));
  // Число считает сервер (по тем же правилам, что и список); пока считает — показываем прежнее
  const counted = useAdsCount(draft, query, visible);
  const last = useRef(0);
  if (counted !== null) last.current = counted;
  const count = counted ?? last.current;
  const active = countActive(draft) > 0;

  return (
    <BottomSheet
      visible={visible}
      title={t('ads.filterSheet.title')}
      height={0.94}
      onClose={onClose}
      headerRight={
        <Pressable accessibilityRole="button" accessibilityLabel={t('ads.filterSheet.reset')} disabled={!active} hitSlop={10} onPress={() => setDraft(emptyFilters())} style={({ pressed }) => ({ minHeight: 44, justifyContent: 'center', opacity: !active ? 0.35 : pressed ? 0.5 : 1 })}>
          <Text style={[type.subhead, { color: colors.textPrimary, fontWeight: '600' }]}>{t('ads.filterSheet.reset')}</Text>
        </Pressable>
      }
    >
      <View style={styles.fill}>
        <ScrollView style={styles.fill} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <SectionLabel>{t('ads.filterSheet.categories')}</SectionLabel>
          {/* Плитки по размеру надписи, по две в ряду (2×2) */}
          <View style={styles.tiles}>
            {[FILTER_CATEGORIES.slice(0, 2), FILTER_CATEGORIES.slice(2, 4)].map((row, index) => (
              <View key={index} style={styles.tileRow}>
                {row.map((item) => {
                  const selected = draft.category === item.value;
                  return (
                    <Pressable
                      key={item.value}
                      accessibilityRole="button"
                      accessibilityLabel={item.label}
                      accessibilityState={{ selected }}
                      hitSlop={{ top: 6, bottom: 6 }}
                      onPress={() => setDraft((current) => selectCategory(current, item.value))}
                      style={({ pressed }) => [styles.tile, { backgroundColor: selected ? colors.primary : colors.fill, opacity: pressed ? 0.8 : 1 }]}
                    >
                      <Text style={[type.subhead, { color: selected ? colors.onPrimary : colors.textPrimary, fontWeight: '600' }]}>{item.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>

          <SectionLabel>{t('ads.filterSheet.general')}</SectionLabel>
          <View>
            <View style={styles.pair}>
              <View style={styles.half}>
                <FloatingField label={t('ads.filterSheet.priceFrom')} value={groupDigits(draft.priceFrom)} onChangeText={(text) => set({ priceFrom: digitsOf(text) })} keyboardType="number-pad" inputMode="numeric" suffix={t('ads.filterSheet.currency')} />
              </View>
              <View style={styles.half}>
                <FloatingField label={t('ads.filterSheet.priceTo')} value={groupDigits(draft.priceTo)} onChangeText={(text) => set({ priceTo: digitsOf(text) })} keyboardType="number-pad" inputMode="numeric" suffix={t('ads.filterSheet.currency')} />
              </View>
            </View>
            <GroupedFilterRow label={t('ads.filterSheet.district')} groups={DISTRICT_GROUPS} keys={draft.districts.map((value) => `${value}|`)} onChange={(keys) => set({ districts: keys.map((key) => key.split('|')[0] as DistrictChoice) })} empty={t('ads.filterSheet.anyM')} />
            <CheckLine>
              <Checkbox compact label={t('ads.filterSheet.withPhoto')} checked={draft.withPhoto} onChange={(withPhoto) => set({ withPhoto })} />
            </CheckLine>
          </View>

          {/* Вещи */}
          <Collapsible show={draft.category === 'items'}>
            <View style={styles.block}>
              <SectionLabel>{t('ads.filters.things')}</SectionLabel>
              <View>
                <GroupedFilterRow label={t('ads.filterSheet.category')} groups={ITEM_CATEGORIES} keys={draft.itemKeys} onChange={(itemKeys) => set({ itemKeys })} />
                <FilterMultiRow label={t('ads.filterSheet.condition')} values={draft.condition} options={ITEM_CONDITIONS} onChange={(condition) => set({ condition })} />
                <CheckLine>
                  <Checkbox compact label={t('ads.price.negotiable')} checked={draft.negotiable} onChange={(negotiable) => set({ negotiable })} />
                </CheckLine>
              </View>
            </View>
          </Collapsible>

          {/* Жильё */}
          <Collapsible show={draft.category === 'housing'}>
            <View style={styles.block}>
              <SectionLabel>{t('ads.filters.housing')}</SectionLabel>
              <View>
                <FilterMultiRow label={t('ads.filterSheet.housingType')} values={draft.housingType} options={HOUSING_TYPES} onChange={(housingType) => set({ housingType })} />
                <FilterMultiRow label={t('ads.filterSheet.term')} values={draft.term} options={RENT_TERM_CHOICES} onChange={(term) => set({ term })} />
                <FilterMultiRow label={t('ads.filterSheet.rooms')} values={draft.rooms} options={ROOMS_COUNTS} onChange={(rooms) => set({ rooms })} />
                <View style={styles.pair}>
                  <View style={styles.half}>
                    <FloatingField label={t('ads.filterSheet.areaFrom')} value={draft.areaFrom} onChangeText={(text) => set({ areaFrom: digitsOf(text).slice(0, 4) })} keyboardType="number-pad" inputMode="numeric" suffix={t('ads.filterSheet.areaUnit')} />
                  </View>
                  <View style={styles.half}>
                    <FloatingField label={t('ads.filterSheet.areaTo')} value={draft.areaTo} onChangeText={(text) => set({ areaTo: digitsOf(text).slice(0, 4) })} keyboardType="number-pad" inputMode="numeric" suffix={t('ads.filterSheet.areaUnit')} />
                  </View>
                </View>
                <FilterMultiRow label={t('ads.filterSheet.audience')} values={draft.audience} options={AUDIENCES} onChange={(audience) => set({ audience })} />
                <FilterMultiRow label={t('ads.filterSheet.timeToUni')} values={draft.timeToUni} options={TIME_TO_UNI_FILTERS} onChange={(timeToUni) => set({ timeToUni })} />
                <FilterMultiRow label={t('ads.filterSheet.amenities')} values={draft.amenities} options={AMENITIES} onChange={(amenities) => set({ amenities })} empty={t('ads.filterSheet.anyP')} />
                <CheckLine>
                  <Checkbox compact label={t('ads.filterSheet.utilitiesIncluded')} checked={draft.utilitiesIncluded} onChange={(utilitiesIncluded) => set({ utilitiesIncluded })} />
                </CheckLine>
                <CheckLine>
                  <Checkbox compact label={t('ads.filterSheet.pets')} checked={draft.pets} onChange={(pets) => set({ pets })} />
                </CheckLine>
              </View>
            </View>
          </Collapsible>

          {/* Услуги */}
          <Collapsible show={draft.category === 'services'}>
            <View style={styles.block}>
              <SectionLabel>{t('ads.sections.services.label')}</SectionLabel>
              <View>
                <GroupedFilterRow label={t('ads.filterSheet.category')} groups={SERVICE_CATEGORIES} keys={draft.serviceKeys} onChange={(serviceKeys) => set({ serviceKeys, serviceAudience: asksAudienceIn(serviceKeys) ? draft.serviceAudience : [] })} />
                <Collapsible show={asksAudienceIn(draft.serviceKeys)}>
                  <FilterMultiRow label={t('ads.detail.specs.forWhom')} values={draft.serviceAudience} options={AUDIENCE_OPTIONS} onChange={(serviceAudience) => set({ serviceAudience })} />
                </Collapsible>
                <FilterMultiRow label={t('ads.detail.specs.format')} values={draft.serviceFormats} options={SERVICE_FORMATS} onChange={(serviceFormats) => set({ serviceFormats })} empty={t('ads.filterSheet.anyM')} />
                <FilterMultiRow label={t('ads.detail.specs.experience')} values={draft.serviceExperience} options={EXPERIENCE_OPTIONS} onChange={(serviceExperience) => set({ serviceExperience })} />
                <FilterMultiRow label={t('ads.detail.specs.whenConvenient')} values={draft.serviceTimes} options={TIME_OPTIONS} onChange={(serviceTimes) => set({ serviceTimes })} empty={t('ads.filterSheet.anyN')} last />
              </View>
            </View>
          </Collapsible>

          {/* Вакансии */}
          <Collapsible show={draft.category === 'jobs'}>
            <View style={styles.block}>
              <SectionLabel>{t('ads.sections.jobs.label')}</SectionLabel>
              <View>
                <GroupedFilterRow label={t('ads.detail.specs.field')} groups={JOB_FIELDS} keys={draft.jobKeys} onChange={(jobKeys) => set({ jobKeys })} />
                <FilterMultiRow label={t('ads.filterSheet.employment')} values={draft.employment} options={EMPLOYMENTS} onChange={(employment) => set({ employment })} empty={t('ads.filterSheet.anyF')} />
                <FilterMultiRow label={t('ads.detail.specs.schedule')} values={draft.schedule} options={SCHEDULE_OPTIONS} onChange={(schedule) => set({ schedule })} empty={t('ads.filterSheet.anyM')} />
                <FilterMultiRow label={t('ads.detail.specs.format')} values={draft.workFormat} options={WORK_FORMATS} onChange={(workFormat) => set({ workFormat })} />
                <FilterMultiRow label={t('ads.detail.specs.experience')} values={draft.jobExperience} options={JOB_EXPERIENCES} onChange={(jobExperience) => set({ jobExperience })} />
                <FloatingField label={t('ads.filterSheet.salaryFrom')} value={groupDigits(draft.salaryFrom)} onChangeText={(text) => set({ salaryFrom: digitsOf(text) })} keyboardType="number-pad" inputMode="numeric" suffix={t('ads.filterSheet.currency')} />
                <CheckLine>
                  <Checkbox compact label={t('ads.detail.studyFriendly')} checked={draft.studyFriendly} onChange={(studyFriendly) => set({ studyFriendly })} />
                </CheckLine>
              </View>
            </View>
          </Collapsible>
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.card }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={showCountText(count)}
            onPress={() => onApply(draft)}
            style={({ pressed }) => [styles.apply, { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 }]}
          >
            <Text numberOfLines={1} style={[type.headline, { color: colors.onPrimary }]}>
              {showCountText(count)}
            </Text>
          </Pressable>
        </View>
      </View>

    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24, gap: 14 },
  tiles: { gap: 8 },
  tileRow: { flexDirection: 'row', gap: 8 },
  tile: { paddingHorizontal: 12, paddingVertical: 7, minHeight: 32, borderRadius: radius.control, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  pair: { flexDirection: 'row', gap: 16 },
  half: { flex: 1 },
  block: { gap: 14, paddingTop: 10 },
  footer: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12, borderTopWidth: StyleSheet.hairlineWidth },
  apply: { minHeight: 50, borderRadius: 12, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
});
