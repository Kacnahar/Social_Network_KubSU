import { BlurView } from 'expo-blur';
import { useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { usePref } from '../settings/prefs';
import { noOutline } from '../../ui/components';
import { SearchIcon } from '../../ui/icons';
import { radius, rounded, type, useColors, useReduceMotion } from '../../ui/theme';
import type { MapMode } from './controls';
import { QUICK_PLACES, buildSpots, searchSpots, type Spot, type Where } from './searchIndex';

// Интерфейс поверх 3D-карты: сверху поиск и кнопка режима, под ними одна строка мест с прокруткой, плашка «где я» и подсказка.
// Сцена, камеры и логика переходов — в Map3DScreen и не меняются; здесь только кнопки.
const BAR_H = 44;
const RADIUS = radius.md;
// Кнопки мест 32 px: зону нажатия добираем до 44 по высоте
const CHIP_SLOP = { top: 6, bottom: 6, left: 0, right: 0 };

// Полупрозрачная «стеклянная» подложка: размытие + цвет карточки 85%, чтобы читалось поверх сцены
function Glass({ radius = RADIUS, style, children }: { radius?: number; style?: object; children?: ReactNode }) {
  const colors = useColors();
  return (
    // Тень на внешнем блоке: overflow hidden на нём же обрезал бы её на iPhone. Размытие обрезается внутренним слоем
    <View style={[{ borderRadius: radius, borderCurve: 'continuous', shadowColor: colors.shadow, shadowOpacity: 1, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } }, style]}>
      <View style={[StyleSheet.absoluteFill, { borderRadius: radius, borderCurve: 'continuous', overflow: 'hidden' }]}>
        <BlurView intensity={40} tint="default" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.card, opacity: 0.85 }]} />
      </View>
      {children}
    </View>
  );
}

// Иконки режима: человечек (Прогулка) и вид сверху (Сверху)
function WalkGlyph({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Circle cx={12} cy={5.5} r={2.5} stroke={color} strokeWidth={1.8} fill="none" />
      <Path d="M12 9v6.5M12 11l-3.5 3M12 11l3.5 3M12 15.5l-2.5 5M12 15.5l2.5 5" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}
function TopGlyph({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Rect x={4} y={4} width={16} height={16} rx={3} stroke={color} strokeWidth={1.8} fill="none" />
      <Path d="M4 12h16M12 4v16" stroke={color} strokeWidth={1.4} strokeLinecap="round" opacity={0.7} />
      <Circle cx={12} cy={12} r={2} fill={color} />
    </Svg>
  );
}

type Props = {
  mode: MapMode;
  onMode: (next: MapMode) => void;
  onGo: (where: Where) => void;
  // Название текущего места (в «Прогулке», когда карта загружена)
  here: string | null;
  loading: string | null;
  note: string | null;
  top: number;
};

export function MapChrome({ mode, onMode, onGo, here, loading, note, top }: Props) {
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  const spots = useMemo(buildSpots, []);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [recentSaved, setRecentSaved] = usePref<string[]>('map3d.recent', []);
  const [lit, setLit] = useState<string | null>(null);
  const [hintSeen, setHintSeen] = usePref<boolean>('map3d.hintSeen', false);
  const [hintShown, setHintShown] = useState(false);
  const [topHint, setTopHint] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  // Подсказку про управление показываем один раз за всё время — на 4 секунды, потом плавно прячем
  const fade = useSharedValue(0);
  const hintStarted = useRef(false);
  useEffect(() => {
    if (mode !== 'walk' || loading !== null || hintSeen || hintStarted.current) return;
    hintStarted.current = true;
    setHintShown(true);
    fade.value = withTiming(1, { duration: 250 });
    const hide = setTimeout(() => {
      fade.value = withTiming(0, { duration: 500 });
      setTimeout(() => {
        setHintShown(false);
        setHintSeen(true);
      }, 520);
    }, 4000);
    return () => clearTimeout(hide);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, loading, hintSeen]);

  // В режиме «Сверху» короткая подсказка при каждом переключении
  useEffect(() => {
    if (mode !== 'top') return setTopHint(false);
    setTopHint(true);
    const timer = setTimeout(() => setTopHint(false), 3500);
    return () => clearTimeout(timer);
  }, [mode]);

  const hintStyle = useAnimatedStyle(() => ({ opacity: fade.value }));

  // Значок режима плавно меняется: человечек гаснет и поворачивается, «сверху» проявляется
  const swap = useSharedValue(mode === 'top' ? 1 : 0);
  useEffect(() => {
    swap.value = reduceMotion ? (mode === 'top' ? 1 : 0) : withTiming(mode === 'top' ? 1 : 0, { duration: 220 });
  }, [mode, reduceMotion, swap]);
  const walkIcon = useAnimatedStyle(() => ({ opacity: 1 - swap.value, transform: [{ rotate: `${swap.value * 90}deg` }, { scale: 1 - swap.value * 0.3 }] }));
  const topIcon = useAnimatedStyle(() => ({ opacity: swap.value, transform: [{ rotate: `${(1 - swap.value) * -90}deg` }, { scale: 0.7 + swap.value * 0.3 }] }));

  const results = useMemo(() => searchSpots(query, spots), [query, spots]);
  const history = useMemo(() => recentSaved.map((id) => spots.find((spot) => spot.id === id)).filter((spot): spot is Spot => spot !== undefined), [recentSaved, spots]);
  const showList = focused;
  const list: Spot[] = query.trim() === '' ? history : results;

  const pick = (spot: Spot) => {
    onGo(spot.where);
    setRecentSaved([spot.id, ...recentSaved.filter((id) => id !== spot.id)].slice(0, 5));
    setQuery('');
    setFocused(false);
    input.current?.blur();
    Keyboard.dismiss();
  };

  const goQuick = (title: string, where: Where) => {
    setLit(title);
    setTimeout(() => setLit((current) => (current === title ? null : current)), 1000);
    onGo(where);
  };

  const message = loading ?? note;

  return (
    <View pointerEvents="box-none" style={[styles.top, { paddingTop: top }]}>
      {/* Поиск и кнопка режима */}
      <View pointerEvents="box-none" style={styles.bar}>
        <Glass style={styles.search}>
          <View style={styles.searchRow}>
            <SearchIcon color={colors.muted} />
            <TextInput
              ref={input}
              accessibilityLabel="Куда идём?"
              value={query}
              onChangeText={setQuery}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 150)}
              placeholder="Куда идём?"
              placeholderTextColor={colors.muted}
              selectionColor={colors.text}
              returnKeyType="search"
              onSubmitEditing={() => list[0] && pick(list[0])}
              autoCorrect={false}
              style={[type.body, styles.searchInput, noOutline, { color: colors.text }]}
            />
          </View>
        </Glass>
        <Pressable accessibilityRole="button" accessibilityLabel={mode === 'walk' ? 'Режим: прогулка. Переключить на вид сверху' : 'Режим: вид сверху. Переключить на прогулку'} onPress={() => onMode(mode === 'walk' ? 'top' : 'walk')} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
          <Glass style={styles.modeButton}>
            <Animated.View style={[styles.icon, walkIcon]}>
              <WalkGlyph color={colors.text} />
            </Animated.View>
            <Animated.View style={[styles.icon, topIcon]}>
              <TopGlyph color={colors.text} />
            </Animated.View>
          </Glass>
        </Pressable>
      </View>

      {/* Результаты поиска: выезжают под полем, не на весь экран */}
      {showList && (list.length > 0 || query.trim() !== '') ? (
        <Glass style={styles.results}>
          <ScrollView keyboardShouldPersistTaps="always" style={styles.resultsScroll}>
            {query.trim() === '' ? <Text style={[styles.sectionLabel, { color: colors.muted }]}>Недавние</Text> : null}
            {list.length === 0 ? <Text style={[type.subhead, styles.none, { color: colors.muted }]}>Ничего не найдено</Text> : null}
            {list.map((spot) => (
              <Pressable key={spot.id} accessibilityRole="button" accessibilityLabel={`${spot.title}, ${spot.hint}`} onPress={() => pick(spot)} style={({ pressed }) => [styles.result, { opacity: pressed ? 0.6 : 1 }]}>
                <Text numberOfLines={1} style={[type.body, { color: colors.text }]}>{spot.title}</Text>
                <Text numberOfLines={1} style={[type.footnote, { color: colors.muted }]}>{spot.hint}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </Glass>
      ) : null}

      {/* Одна строка мест с прокруткой, по краям плавное затухание */}
      <View pointerEvents="box-none" style={styles.placesWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.places}>
          {QUICK_PLACES.map((place) => {
            const active = lit === place.title;
            return (
              <Pressable key={place.title} accessibilityRole="button" accessibilityLabel={`Перейти: ${place.title}`} hitSlop={CHIP_SLOP} onPress={() => goQuick(place.title, place.where)}>
                <Glass radius={radius.sm} style={styles.chip}>
                  {active ? <View style={[StyleSheet.absoluteFill, { ...rounded('sm'), backgroundColor: colors.primary }]} /> : null}
                  <Text style={[styles.chipText, { color: active ? colors.onPrimary : colors.text }]}>{place.title}</Text>
                </Glass>
              </Pressable>
            );
          })}
        </ScrollView>
        <EdgeFade side="left" color={colors.background} />
        <EdgeFade side="right" color={colors.background} />
      </View>

      {/* Плашка «где я» слева под строкой мест */}
      {here && mode === 'walk' ? (
        <View pointerEvents="none" style={styles.hereRow}>
          <Glass radius={radius.sm}>
            <Text accessibilityLabel={`Вы здесь: ${here}`} style={[styles.hereText, { color: colors.text }]}>{here}</Text>
          </Glass>
        </View>
      ) : null}

      {message ? (
        <View pointerEvents="none" style={styles.centerRow}>
          <Glass radius={RADIUS}>
            <Text style={[type.footnote, styles.hint, { color: colors.text }]}>{message}</Text>
          </Glass>
        </View>
      ) : null}
      {!message && hintShown ? (
        <Animated.View pointerEvents="none" style={[styles.centerRow, hintStyle]}>
          <Glass radius={RADIUS}>
            <Text style={[type.footnote, styles.hint, { color: colors.text }]}>{Platform.OS === 'web' ? 'Слева — идти, справа — осматриваться. На клавиатуре: W A S D и стрелки' : 'Слева — идти, справа — осматриваться'}</Text>
          </Glass>
        </Animated.View>
      ) : null}
      {!message && topHint ? (
        <View pointerEvents="none" style={styles.centerRow}>
          <Glass radius={RADIUS}>
            <Text style={[type.footnote, styles.hint, { color: colors.text }]}>Нажмите на место на карте, чтобы пройтись там</Text>
          </Glass>
        </View>
      ) : null}
    </View>
  );
}

// Края строки мест мягко уходят в фон: несколько ступенек прозрачности
function EdgeFade({ side, color }: { side: 'left' | 'right'; color: string }) {
  const steps = [0.55, 0.38, 0.22, 0.1];
  return (
    <View pointerEvents="none" style={[styles.fade, side === 'left' ? { left: 0, flexDirection: 'row' } : { right: 0, flexDirection: 'row-reverse' }]}>
      {steps.map((alpha, i) => (
        <View key={i} style={{ width: 6, backgroundColor: color, opacity: alpha }} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, gap: 8 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 },
  search: { flex: 1, height: BAR_H },
  searchRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 },
  searchInput: { flex: 1, minWidth: 0, height: BAR_H, paddingVertical: 0 },
  modeButton: { width: BAR_H, height: BAR_H, alignItems: 'center', justifyContent: 'center' },
  icon: { position: 'absolute', width: 22, height: 22 },
  results: { marginHorizontal: 12, marginRight: 12 + BAR_H + 8, zIndex: 5 },
  resultsScroll: { maxHeight: BAR_H * 5 },
  sectionLabel: { fontSize: 12, lineHeight: 16, paddingHorizontal: 14, paddingTop: 10 },
  none: { paddingHorizontal: 14, paddingVertical: 12 },
  result: { minHeight: BAR_H, paddingHorizontal: 14, paddingVertical: 6, justifyContent: 'center' },
  // Строка выше кнопок на 6 px сверху и снизу (иначе зона нажатия обрезается), отрицательный отступ сохраняет раскладку
  placesWrap: { height: 44, marginVertical: -6 },
  places: { gap: 6, paddingHorizontal: 12, alignItems: 'center' },
  chip: { height: 32, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  fade: { position: 'absolute', top: 6, bottom: 6 },
  hereRow: { paddingHorizontal: 12, alignItems: 'flex-start' },
  hereText: { fontSize: 12, lineHeight: 16, paddingHorizontal: 10, paddingVertical: 5 },
  centerRow: { alignItems: 'center', paddingHorizontal: 16 },
  hint: { paddingHorizontal: 12, paddingVertical: 6, textAlign: 'center' },
});
