import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useFrameCallback, useSharedValue, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { t } from '../../i18n';
import { useColors, useReduceMotion } from '../../ui/theme';
import { MicIcon } from '../messages/MessageIcons';

// Большая кнопка микрофона по центру Войса. Открыто: кнопка бьётся как сердце (двойной удар, период 1,5 с), а на каждый удар
// от неё расходится тонкий круг («рябь»), одновременно видно 2–3 круга. Закрыто — бледная кнопка, никакой анимации.
// Нажатие: сильный удар (×1,15), быстрая яркая рябь, затем переход. «Уменьшение движения» — только мягкий пульс без ряби.
// Всё на потоке анимации (reanimated); один общий «такт» (clock) задаёт и пульс, и рябь, поэтому они идут в одном ритме.
const SIZE = 110;
const PERIOD = 1.5; // секунд между ударами
const RIPPLE_LIFE = 3; // секунд жизни одного круга
const RINGS = 3; // кругов хватает на 3 / 1,5 = 2 одновременных, третий — запас на стыке
const RIPPLE_MAX = 2.8; // во сколько раз круг вырастает от размера кнопки

// Двойной удар: 1 → 1,08 → 0,98 → 1,04 → 1 за первые 0,45 с такта, дальше покой
function heartbeat(phase: number): number {
  'worklet';
  const t = phase * PERIOD;
  const keys = [0, 0.11, 0.22, 0.32, 0.45];
  const values = [1, 1.08, 0.98, 1.04, 1];
  if (t >= keys[4]!) return 1;
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i]!) {
      const p = (t - keys[i - 1]!) / (keys[i]! - keys[i - 1]!);
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * p);
      return values[i - 1]! + (values[i]! - values[i - 1]!) * eased;
    }
  }
  return 1;
}

function Ripple({ index, clock, running, color }: { index: number; clock: SharedValue<number>; running: SharedValue<number>; color: string }) {
  const style = useAnimatedStyle(() => {
    // Круг i стартует ровно в момент удара i-го такта и живёт RIPPLE_LIFE секунд; кругов RINGS, они ходят по кругу
    const cycle = PERIOD * RINGS;
    const age = (((clock.value - index * PERIOD) % cycle) + cycle) % cycle;
    const alive = running.value > 0 && age <= RIPPLE_LIFE && clock.value >= index * PERIOD;
    const p = Math.min(1, age / RIPPLE_LIFE);
    const eased = 1 - Math.pow(1 - p, 3); // Easing.out: быстро расходится, замедляется к краю
    const scale = 1 + (RIPPLE_MAX - 1) * eased;
    // Толщину линии держим 1,2 px при любом масштабе
    return { opacity: alive ? 0.5 * (1 - p) : 0, borderWidth: 1.2 / scale, transform: [{ scale }] };
  });
  return <Animated.View pointerEvents="none" style={[styles.ring, style, { borderColor: color }]} />;
}

type Props = { active: boolean; onPress: () => void; disabledLabel?: string; onTap?: () => void };

export function VoiceMic({ active, onPress, disabledLabel, onTap }: Props) {
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  const clock = useSharedValue(0);
  const running = useSharedValue(0);
  const strike = useSharedValue(1);
  const burst = useSharedValue(1);

  // Такт идёт только пока открыто; при каждом открытии начинается с нуля — первый удар и первый круг строго вместе
  useFrameCallback((frame) => {
    if (running.value > 0) clock.value += (frame.timeSincePreviousFrame ?? 16) / 1000;
  });
  useEffect(() => {
    if (active) {
      clock.value = 0;
      running.value = 1;
    } else {
      running.value = 0;
    }
  }, [active, clock, running]);

  const button = useAnimatedStyle(() => {
    let beat = 1;
    if (running.value > 0) beat = reduceMotion ? 1 + 0.03 * Math.sin((clock.value / PERIOD) * Math.PI * 2) : heartbeat((clock.value % PERIOD) / PERIOD);
    return { transform: [{ scale: beat * strike.value }] };
  });
  // Быстрая яркая рябь при нажатии
  const burstStyle = useAnimatedStyle(() => {
    const scale = 1 + 1.2 * burst.value;
    return { opacity: burst.value >= 1 ? 0 : 0.9 * (1 - burst.value), borderWidth: 2 / scale, transform: [{ scale }] };
  });

  const handlePress = () => {
    if (!active) {
      onPress();
      return;
    }
    onTap?.();
    if (reduceMotion) {
      onPress();
      return;
    }
    strike.value = withSequence(withTiming(1.15, { duration: 80 }), withSpring(1, { damping: 12, stiffness: 240 }));
    burst.value = 0;
    burst.value = withTiming(1, { duration: 480, easing: Easing.out(Easing.cubic) });
    // Даём удару и ряби проявиться, затем переход
    setTimeout(onPress, 320);
  };

  return (
    <View style={styles.wrap}>
      {active && !reduceMotion ? Array.from({ length: RINGS }, (_, i) => <Ripple key={i} index={i} clock={clock} running={running} color={colors.text} />) : null}
      {active && !reduceMotion ? <Animated.View pointerEvents="none" style={[styles.ring, burstStyle, { borderColor: colors.text }]} /> : null}
      <Animated.View style={button}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={active ? t('rooms.mic.joinLabel') : (disabledLabel ?? t('rooms.mic.closedLabel'))}
          accessibilityState={{ disabled: !active }}
          onPress={handlePress}
          style={[styles.button, { backgroundColor: colors.primary, opacity: active ? 1 : 0.3 }]}
        >
          <MicIcon color={colors.onPrimary} size={44} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  button: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, alignItems: 'center', justifyContent: 'center' },
  // Круги лежат в центре, рисуются размером кнопки и растут масштабом до ×2,8
  ring: { position: 'absolute', width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: 1.2 },
});
