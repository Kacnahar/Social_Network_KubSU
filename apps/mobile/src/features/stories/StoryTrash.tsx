import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

// Корзина внизу по центру, как в Instagram (reanimated, всё на потоке анимации).
// drag 0..1 — выезд снизу; over 0..1 — слой над корзиной (растёт до 1.3×, белый фон, чёрная иконка, крышка приоткрыта на ~20°);
// shake — короткое «покачивание» при удалении.
export const TRASH_SIZE = 56;

export type TrashAnim = { drag: SharedValue<number>; over: SharedValue<number>; shake: SharedValue<number> };

export function useTrashAnimation(): TrashAnim {
  return { drag: useSharedValue(0), over: useSharedValue(0), shake: useSharedValue(0) };
}

const WHITE = '#FFFFFF';
const BLACK = '#111111';

function Glyph({ color, lid }: { color: string; lid: SharedValue<number> }) {
  // Крышка поворачивается вокруг правого края (сдвиги переносят точку вращения); отрицательный угол — левый край вверх
  const lidStyle = useAnimatedStyle(() => ({ transform: [{ translateX: 7.5 }, { rotate: `${-0.35 * lid.value}rad` }, { translateX: -7.5 }] }));
  return (
    <View style={styles.glyph}>
      <Svg width={24} height={24} viewBox="0 0 24 24" style={StyleSheet.absoluteFill}>
        <Path d="M6.5 9.5l.9 9.2c.1 1 .9 1.8 1.9 1.8h5.4c1 0 1.8-.8 1.9-1.8l.9-9.2" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M10 12.5v5M14 12.5v5" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, lidStyle]}>
        <Svg width={24} height={24} viewBox="0 0 24 24">
          <Path d="M4.5 6.5h15M9.5 6.5V5c0-.6.4-1 1-1h3c.6 0 1 .4 1 1v1.5" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </Animated.View>
    </View>
  );
}

export function StoryTrash({ x, y, anim }: { x: number; y: number; anim: TrashAnim }) {
  const { drag, over, shake } = anim;
  const box = useAnimatedStyle(() => ({
    opacity: Math.min(1, drag.value * 1.4),
    backgroundColor: interpolateColor(over.value, [0, 1], ['rgba(0,0,0,0.55)', 'rgba(255,255,255,1)']),
    transform: [{ translateY: interpolate(drag.value, [0, 1], [110, 0]) }, { rotate: `${shake.value}rad` }, { scale: interpolate(over.value, [0, 1], [1, 1.3]) }],
  }));
  const whiteGlyph = useAnimatedStyle(() => ({ opacity: 1 - over.value }));
  const blackGlyph = useAnimatedStyle(() => ({ opacity: over.value }));
  return (
    <Animated.View pointerEvents="none" style={[styles.box, { left: x - TRASH_SIZE / 2, top: y - TRASH_SIZE / 2 }, box]}>
      <Animated.View style={[styles.layer, whiteGlyph]}>
        <Glyph color={WHITE} lid={over} />
      </Animated.View>
      <Animated.View style={[styles.layer, blackGlyph]}>
        <Glyph color={BLACK} lid={over} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', width: TRASH_SIZE, height: TRASH_SIZE, borderRadius: TRASH_SIZE / 2, borderWidth: 1, borderColor: 'rgba(255,255,255,0.55)', alignItems: 'center', justifyContent: 'center' },
  layer: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  glyph: { width: 24, height: 24 },
});
