import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, rounded, type, useColors } from '../../ui/theme';
import { MONTHS, daysInMonth } from './signupForm';
import { t } from '../../i18n';

// Выбор даты рождения на чистом JS (без нативных модулей): окно с тремя колёсиками «день · месяц · год».
// Колёсико — ScrollView со «щёлканьем» по строкам (snapToInterval 44), выбранная строка стоит по центру на полоске.
// Нельзя выбрать несуществующий день (31 февраля), будущее и возраст младше minAge лет.
export type Ymd = { day: number; month: number; year: number };

const ROW = 44;
const VISIBLE = 5; // строк в колёсике; выбранная — посередине
const MIN_YEAR = 1940;

const dateOf = (v: Ymd) => new Date(v.year, v.month - 1, v.day);

type Props = { visible: boolean; value: Ymd | null; minAge: number; onCancel: () => void; onDone: (value: Ymd) => void };

export function BirthDatePicker({ visible, value, minAge, onCancel, onDone }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const today = new Date();
  const MONTH_NAMES = MONTHS.map((name) => name.toLowerCase());
  const latest: Ymd = { day: today.getDate(), month: today.getMonth() + 1, year: today.getFullYear() - minAge };
  const START: Ymd = { day: 1, month: 1, year: 2005 };
  const [draft, setDraft] = useState<Ymd>(value ?? START);

  // Каждый раз при открытии колёса встают на текущее значение (пустое поле — 01 · январь · 2005)
  useEffect(() => {
    if (visible) {
      setDraft(value ?? START);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Приводим выбор к допустимому: день не больше дней в месяце, дата не позже «сегодня минус minAge лет»
  const fix = (next: Ymd): Ymd => {
    let { day, month, year } = next;
    year = Math.min(Math.max(year, MIN_YEAR), latest.year);
    day = Math.min(day, daysInMonth(month, year));
    if (dateOf({ day, month, year }) > dateOf(latest)) {
      month = latest.month;
      day = Math.min(day, latest.day);
      if (dateOf({ day, month, year }) > dateOf(latest)) day = latest.day;
    }
    return { day, month, year };
  };
  const change = (patch: Partial<Ymd>) => setDraft((current) => fix({ ...current, ...patch }));

  const days = useMemo(() => Array.from({ length: daysInMonth(draft.month, draft.year) }, (_, i) => String(i + 1).padStart(2, '0')), [draft.month, draft.year]);
  const years = useMemo(() => Array.from({ length: latest.year - MIN_YEAR + 1 }, (_, i) => String(MIN_YEAR + i)), [latest.year]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={styles.overlay}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.close')} style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border, paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.bar}>
            <Pressable accessibilityRole="button" accessibilityLabel={t('common.cancel')} hitSlop={10} onPress={onCancel}>
              <Text style={[type.body, { color: colors.muted }]}>{t('common.cancel')}</Text>
            </Pressable>
            <Text accessibilityRole="header" style={[type.headline, { color: colors.text }]}>{t('auth.birth.title')}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('common.done')}
              hitSlop={10}
              onPress={() => {
                onDone(draft);
              }}
            >
              <Text style={[type.body, { color: colors.text, fontWeight: '700' }]}>{t('common.done')}</Text>
            </Pressable>
          </View>

          <View style={styles.wheels}>
            {/* Полоска выбранной строки лежит под колёсиками и не ловит касания */}
            <View pointerEvents="none" style={[styles.band, { backgroundColor: colors.fill }]} />
            <Wheel kind="day" label={t('auth.birth.day')} items={days} index={draft.day - 1} flex={1} onSelect={(i) => change({ day: i + 1 })} />
            <Wheel kind="month" label={t('auth.birth.month')} items={MONTH_NAMES} index={draft.month - 1} flex={2} onSelect={(i) => change({ month: i + 1 })} />
            <Wheel kind="year" label={t('auth.birth.year')} items={years} index={draft.year - MIN_YEAR} flex={1.3} onSelect={(i) => change({ year: MIN_YEAR + i })} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

type WheelProps = { kind: 'day' | 'month' | 'year'; label: string; items: readonly string[]; index: number; flex: number; onSelect: (index: number) => void };

function Wheel({ kind, label, items, index, flex, onSelect }: WheelProps) {
  const colors = useColors();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settled = useRef(index);
  const ready = useRef(false);
  const pad = ROW * Math.floor(VISIBLE / 2);

  // Выставить колёсико на нужную строку (при открытии и когда значение поправили, например день 31 → 28)
  useEffect(() => {
    settled.current = index;
    if (ready.current) scroller.current?.scrollTo({ y: index * ROW, animated: false });
  }, [index, items.length]);

  const settle = (y: number) => {
    const next = Math.max(0, Math.min(items.length - 1, Math.round(y / ROW)));
    settled.current = next;
    if (next !== index) onSelect(next);
    // Если значение поправили (например, нельзя дальше), возвращаем колёсико на допустимую строку
    else scroller.current?.scrollTo({ y: next * ROW, animated: true });
  };

  // На телефоне ждём конца инерции, в браузере (мышь, колёсико) — паузы в прокрутке
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = event.nativeEvent.contentOffset.y;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => settle(y), 140);
  };

  return (
    <View style={{ flex }} accessibilityLabel={label}>
      <ScrollView
        ref={scroller}
        style={styles.wheel}
        showsVerticalScrollIndicator={false}
        snapToInterval={ROW}
        decelerationRate="fast"
        scrollEventThrottle={16}
        onScroll={onScroll}
        onMomentumScrollEnd={(event) => settle(event.nativeEvent.contentOffset.y)}
        onLayout={() => {
          ready.current = true;
          scroller.current?.scrollTo({ y: settled.current * ROW, animated: false });
        }}
        contentContainerStyle={{ paddingVertical: pad }}
        contentOffset={{ x: 0, y: index * ROW }}
      >
        {items.map((item, i) => (
          <Pressable key={item} accessibilityRole="button" accessibilityLabel={`${label}: ${item}`} onPress={() => { scroller.current?.scrollTo({ y: i * ROW, animated: true }); onSelect(i); }} style={styles.row}>
            <Text style={[type.title, { color: colors.text, fontWeight: i === index ? '700' : '400', opacity: i === index ? 1 : 0.45, textTransform: kind === 'month' ? 'capitalize' : 'none' }]}>{item}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, borderCurve: 'continuous', borderWidth: StyleSheet.hairlineWidth, borderBottomWidth: 0, paddingHorizontal: 16, paddingTop: 16, gap: 8, width: '100%', maxWidth: 480, alignSelf: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 },
  wheels: { flexDirection: 'row', height: ROW * VISIBLE, gap: 4 },
  band: { position: 'absolute', left: 0, right: 0, top: ROW * Math.floor(VISIBLE / 2), height: ROW, ...rounded('md') },
  wheel: { flex: 1 },
  row: { height: ROW, alignItems: 'center', justifyContent: 'center' },
});
