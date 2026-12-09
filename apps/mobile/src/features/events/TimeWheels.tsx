import { useEffect, useMemo, useRef, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { t } from '../../i18n';
import { rounded, type, useColors } from '../../ui/theme';
import { monthShort } from './months';

// Выбор своего времени напоминания: три колёсика «день · часы · минуты» на чистом JS (работает и в браузере).
// День — от min до max (обычно «сейчас» и начало события), минуты шагом 5. Время вне [min, max] поправляется само

const ROW = 40;
const VISIBLE = 5;
const MINUTE_STEP = 5;
const DAY = 86_400_000;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const pad = (value: number) => String(value).padStart(2, '0');

// «Сегодня», «Завтра», дальше «9 дек»
function dayLabel(day: Date, today: Date): string {
  const diff = Math.round((startOfDay(day).getTime() - startOfDay(today).getTime()) / DAY);
  if (diff === 0) return t('catalog.events.groups.today');
  if (diff === 1) return t('catalog.events.groups.tomorrow');
  return `${day.getDate()} ${monthShort(day)}`;
}

// Ближайшее допустимое время: не раньше min (с округлением вверх до шага) и не позже max
export function clampTime(value: Date, min: Date, max: Date): Date {
  const step = MINUTE_STEP * 60_000;
  const first = new Date(Math.ceil(min.getTime() / step) * step);
  const last = new Date(Math.floor(max.getTime() / step) * step);
  const rounded = new Date(Math.round(value.getTime() / step) * step);
  if (rounded.getTime() < first.getTime()) return first;
  if (rounded.getTime() > last.getTime()) return last;
  return rounded;
}

type Props = { value: Date; min: Date; max: Date; onChange: (value: Date) => void };

export function TimeWheels({ value, min, max, onChange }: Props) {
  const colors = useColors();
  const days = useMemo(() => {
    const list: Date[] = [];
    for (let day = startOfDay(min); day.getTime() <= max.getTime(); day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)) list.push(day);
    return list;
  }, [min, max]);
  const hours = useMemo(() => Array.from({ length: 24 }, (_, i) => pad(i)), []);
  const minutes = useMemo(() => Array.from({ length: 60 / MINUTE_STEP }, (_, i) => pad(i * MINUTE_STEP)), []);

  const dayIndex = Math.max(0, days.findIndex((day) => day.getTime() === startOfDay(value).getTime()));
  const set = (patch: { day?: Date; hour?: number; minute?: number }) => {
    const base = patch.day ?? startOfDay(value);
    const next = new Date(base.getFullYear(), base.getMonth(), base.getDate(), patch.hour ?? value.getHours(), patch.minute ?? value.getMinutes());
    onChange(clampTime(next, min, max));
  };

  return (
    <View style={styles.wheels}>
      <View pointerEvents="none" style={[styles.band, { backgroundColor: colors.fill }]} />
      <Wheel label={t('catalog.events.wheel.day')} items={days.map((day) => dayLabel(day, min))} index={dayIndex} flex={1.6} onSelect={(i) => set({ day: days[i] })} />
      <Wheel label={t('catalog.events.wheel.hour')} items={hours} index={value.getHours()} flex={1} onSelect={(i) => set({ hour: i })} />
      <Wheel label={t('catalog.events.wheel.minute')} items={minutes} index={Math.floor(value.getMinutes() / MINUTE_STEP)} flex={1} onSelect={(i) => set({ minute: i * MINUTE_STEP })} />
    </View>
  );
}

type WheelProps = { label: string; items: readonly string[]; index: number; flex: number; onSelect: (index: number) => void };

// Колёсико: прокрутка со «щёлканьем» по строкам; выбранная строка — по центру на полоске
function Wheel({ label, items, index, flex, onSelect }: WheelProps) {
  const colors = useColors();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settled = useRef(index);
  const ready = useRef(false);
  const padding = ROW * Math.floor(VISIBLE / 2);

  // Значение поправили (например, время раньше «сейчас») — колёсико встаёт на нужную строку
  useEffect(() => {
    settled.current = index;
    if (ready.current) scroller.current?.scrollTo({ y: index * ROW, animated: true });
  }, [index, items.length]);

  const settle = (y: number) => {
    const next = Math.max(0, Math.min(items.length - 1, Math.round(y / ROW)));
    settled.current = next;
    if (next !== index) onSelect(next);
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
        nestedScrollEnabled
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
        contentContainerStyle={{ paddingVertical: padding }}
        contentOffset={{ x: 0, y: index * ROW }}
      >
        {items.map((item, i) => (
          <Pressable
            key={`${item}-${i}`}
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${item}`}
            onPress={() => {
              scroller.current?.scrollTo({ y: i * ROW, animated: true });
              onSelect(i);
            }}
            style={styles.row}
          >
            <Text style={[type.headline, { color: colors.text, fontWeight: i === index ? '700' : '400', opacity: i === index ? 1 : 0.4 }]}>{item}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wheels: { flexDirection: 'row', height: ROW * VISIBLE, gap: 4 },
  band: { position: 'absolute', left: 0, right: 0, top: ROW * Math.floor(VISIBLE / 2), height: ROW, ...rounded('md') },
  wheel: { flex: 1 },
  row: { height: ROW, alignItems: 'center', justifyContent: 'center' },
});
