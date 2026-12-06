import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { dateFormat, formatNumber } from '../../../i18n/format';
import { type, useColors } from '../../../ui/theme';
import { t } from '../../../i18n';

const HEIGHT = 96;

// День статистики приходит строкой ГГГГ-ММ-ДД; рисуем его как полдень по местному времени, чтобы дата не «съезжала»
export const dayDate = (day: string): Date => new Date(`${day}T12:00:00`);

// Один график: подпись слева, справа крупное число (сумма за период или значение выбранного дня).
// Столбики по дням без библиотек: чёрные (в тёмной теме белые), нулевой день — тонкая серая полоска.
// Нажатие на столбик выбирает день, повторное — снимает выбор
export function BarChart({ label, values, days }: { label: string; values: readonly number[]; days: readonly string[] }) {
  const colors = useColors();
  const [picked, setPicked] = useState<number | null>(null);
  const max = Math.max(1, ...values);
  const sum = values.reduce((total, value) => total + value, 0);
  const short = dateFormat({ day: 'numeric', month: 'short' });
  const long = dateFormat({ day: 'numeric', month: 'long' });
  const chosen = picked !== null && picked < values.length ? picked : null;
  const caption = chosen !== null ? long.format(dayDate(days[chosen] ?? '')) : t('ads.stats.forDays', { count: days.length });
  const gap = values.length > 10 ? 2 : 6;

  return (
    <View style={styles.block}>
      <View style={styles.head}>
        <View style={styles.headText}>
          <Text style={[type.headline, { color: colors.textPrimary }]}>{label}</Text>
          <Text style={[type.footnote, { color: colors.muted }]}>{caption}</Text>
        </View>
        <Text style={[type.title, { color: colors.textPrimary }]}>{formatNumber(chosen !== null ? (values[chosen] ?? 0) : sum)}</Text>
      </View>
      <View accessibilityRole="image" accessibilityLabel={`${label}: ${formatNumber(sum)}`} style={[styles.bars, { gap }]}>
        {values.map((value, index) => {
          const active = chosen === null || chosen === index;
          const height = value === 0 ? 2 : Math.max(4, Math.round((value / max) * HEIGHT));
          return (
            <Pressable
              key={days[index] ?? index}
              accessibilityRole="button"
              accessibilityLabel={`${long.format(dayDate(days[index] ?? ''))}: ${value}`}
              onPress={() => setPicked(chosen === index ? null : index)}
              style={styles.slot}
            >
              <View style={[styles.bar, { height, backgroundColor: value === 0 ? colors.fill : colors.primary, opacity: active ? 1 : 0.3 }]} />
            </Pressable>
          );
        })}
      </View>
      <View style={styles.axis}>
        <Text style={[type.footnote, { color: colors.muted }]}>{days[0] ? short.format(dayDate(days[0])) : ''}</Text>
        <Text style={[type.footnote, { color: colors.muted }]}>{days.length > 0 ? short.format(dayDate(days[days.length - 1] ?? '')) : ''}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: 12 },
  head: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 },
  headText: { flex: 1, gap: 2 },
  bars: { height: HEIGHT, flexDirection: 'row', alignItems: 'flex-end' },
  slot: { flex: 1, height: HEIGHT, justifyContent: 'flex-end' },
  bar: { width: '100%', borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  axis: { flexDirection: 'row', justifyContent: 'space-between' },
});
