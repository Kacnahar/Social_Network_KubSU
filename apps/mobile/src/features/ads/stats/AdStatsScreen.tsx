import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { formatNumber } from '../../../i18n/format';
import { Button, ErrorText, ListScreen } from '../../../ui/components';
import { ScreenBar } from '../../../ui/ScreenBar';
import { radius, type, useColors } from '../../../ui/theme';
import { BarChart } from './BarChart';
import { t } from '../../../i18n';

export type StatsPeriod = 7 | 30;
export type AdStatsTotals = { views: number; contacts: number; favorites: number };
export type AdStatsDay = { day: string } & AdStatsTotals;
// totals — за всё время (просмотры и «написали» — разные люди; избранное — сколько держат сейчас), days — по дням периода
export type AdStatsData = { totals: AdStatsTotals; days: AdStatsDay[] };

type Props = {
  title: string | null;
  period: StatsPeriod;
  onPeriod: (period: StatsPeriod) => void;
  stats: AdStatsData | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onBack: () => void;
};

const PERIODS: readonly StatsPeriod[] = [7, 30];

// Статистика объявления (видит только автор): три числа за всё время, переключатель 7 / 30 дней и три графика по дням.
// Кто именно смотрел или добавил в избранное — не показывается
export function AdStatsScreen({ title, period, onPeriod, stats, loading, error, onRetry, onBack }: Props) {
  const colors = useColors();
  const days = stats?.days.map((day) => day.day) ?? [];
  return (
    <ListScreen>
      <ScreenBar title={t('ads.stats.title')} onBack={onBack} />
      {stats ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {title ? (
            <Text numberOfLines={2} style={[type.subhead, { color: colors.muted }]}>
              {title}
            </Text>
          ) : null}
          <View style={[styles.totals, { borderColor: colors.border }]}>
            <Total value={stats.totals.views} label={t('ads.stats.views')} />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <Total value={stats.totals.contacts} label={t('ads.stats.contacts')} />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <Total value={stats.totals.favorites} label={t('ads.stats.favorites')} />
          </View>
          <Text style={[type.footnote, { color: colors.muted }]}>{t('ads.stats.note')}</Text>
          <View accessibilityRole="tablist" style={styles.segments}>
            {PERIODS.map((option) => {
              const active = option === period;
              return (
                <Pressable
                  key={option}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  onPress={() => onPeriod(option)}
                  style={({ pressed }) => [styles.segment, { backgroundColor: active ? colors.primary : colors.fill, opacity: pressed ? 0.7 : 1 }]}
                >
                  <Text style={[type.footnote, styles.segmentText, { color: active ? colors.onPrimary : colors.text }]}>{t('ads.stats.period', { count: option })}</Text>
                </Pressable>
              );
            })}
          </View>
          {/* key: при смене периода выбранный день сбрасывается */}
          <View key={period} style={styles.charts}>
            <BarChart label={t('ads.stats.viewsChart')} values={stats.days.map((day) => day.views)} days={days} />
            <BarChart label={t('ads.stats.contactsChart')} values={stats.days.map((day) => day.contacts)} days={days} />
            <BarChart label={t('ads.stats.favoritesChart')} values={stats.days.map((day) => day.favorites)} days={days} />
          </View>
          {loading ? <ActivityIndicator color={colors.primary} /> : null}
        </ScrollView>
      ) : loading ? (
        <ActivityIndicator accessibilityLabel={t('common.loading')} color={colors.primary} style={styles.spinner} />
      ) : (
        <View style={styles.empty}>
          <ErrorText>{error ?? t('ads.stats.failed')}</ErrorText>
          <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={onRetry} />
        </View>
      )}
    </ListScreen>
  );
}

function Total({ value, label }: { value: number; label: string }) {
  const colors = useColors();
  return (
    <View style={styles.total}>
      <Text style={[type.title, { color: colors.textPrimary }]}>{formatNumber(value)}</Text>
      <Text numberOfLines={2} style={[type.footnote, styles.totalLabel, { color: colors.muted }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 4, paddingBottom: 32, gap: 16 },
  totals: { flexDirection: 'row', alignItems: 'stretch', borderWidth: 1, borderRadius: 12, borderCurve: 'continuous', paddingVertical: 14 },
  total: { flex: 1, alignItems: 'center', gap: 2, paddingHorizontal: 6 },
  totalLabel: { textAlign: 'center' },
  divider: { width: StyleSheet.hairlineWidth },
  segments: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, minHeight: 34, borderRadius: radius.control, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  segmentText: { fontWeight: '600' },
  charts: { gap: 28, paddingTop: 4 },
  spinner: { paddingVertical: 28 },
  empty: { alignItems: 'center', gap: 14, paddingTop: 72, paddingHorizontal: 24 },
});
