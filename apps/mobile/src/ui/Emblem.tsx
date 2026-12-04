import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, useFrameCallback, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { OrbitIcon, type OrbitIconName } from '../features/auth/OrbitIcons';
import { useColors, useReduceMotion } from './theme';
import { t } from '../i18n';

// Иллюстрация стартового экрана: человек в центре и кружки с иконками разделов на трёх наклонных орбитах (как кольца планеты).
// Кружок на дальней стороне орбиты меньше, бледнее и уходит ЗА человека, на ближней — крупнее, ярче и ПЕРЕД ним.
// Всё считается на потоке анимации (reanimated); при наклоне телефона сцена слегка поворачивается (±10°).
// При «Уменьшении движения» орбиты и значки стоят на месте, остаётся лишь лёгкое покачивание человека. Это нейтральный знак, не логотип вуза.

type Tone = 'primary' | 'tint' | 'muted';
type Dot = { orbit: 0 | 1 | 2; phase: number; size: number; tone: Tone; icon: OrbitIconName | null; breath: number };

// Орбиты — настоящие 3D-кольца: окружность наклоняется вокруг оси X, медленно поворачивается вокруг вертикальной оси (прецессия),
// «качается» по наклону, чуть дышит радиусом и вытягивается; потом поворот в плоскости экрана и перспектива.
// У каждого параметра свой период (взаимно простые числа секунд), поэтому рисунок почти не повторяется.
// Линия и значки считаются одной функцией, поэтому значки всегда точно на своей линии.
type OrbitSpec = {
  radius: number; // доля размера
  speed: number; // рад/с по орбите, знак — направление
  roll: number; // поворот кольца в плоскости экрана, градусы
  tilt: number; // базовый наклон по X, градусы (±15° качается)
  precession: number; // секунд на оборот вокруг вертикали, знак — направление
  rollPeriod: number; // секунд на оборот вокруг человека в плоскости экрана, знак — направление
  tiltPeriod: number;
  breathPeriod: number;
  stretchPeriod: number;
  seed: number;
};
const ORBITS: readonly OrbitSpec[] = [
  { radius: 0.46, speed: 0.5, roll: -18, tilt: 60, precession: 61, rollPeriod: 53, tiltPeriod: 23, breathPeriod: 37, stretchPeriod: 51, seed: 0 },
  { radius: 0.4, speed: -0.36, roll: 22, tilt: 55, precession: -47, rollPeriod: -67, tiltPeriod: 29, breathPeriod: 31, stretchPeriod: 43, seed: 2.1 },
  { radius: 0.32, speed: 0.62, roll: 70, tilt: 65, precession: 73, rollPeriod: 79, tiltPeriod: 17, breathPeriod: 41, stretchPeriod: 59, seed: 4.2 },
];
const TAU = Math.PI * 2;
const SEGMENTS = 48; // отрезков на орбиту: при радиусе ~120 px отклонение от дуги меньше 0,3 px
const ECCENTRICITY = 0.12; // насколько значок ускоряется на ближней стороне и замедляется на дальней

// Параметры орбиты на момент t (одни и те же для линии и для значков): считаются ОДИН раз за кадр в `useDerivedValue`
type OrbitParams = { radius: number; stretch: number; cosTilt: number; sinTilt: number; cosPsi: number; sinPsi: number; cosRoll: number; sinRoll: number; size: number };

function orbitParams(orbit: OrbitSpec, t: number, size: number): OrbitParams {
  'worklet';
  const radius = orbit.radius * size * (1 + 0.08 * Math.sin((TAU * t) / orbit.breathPeriod + orbit.seed));
  const stretch = 1 + 0.06 * Math.sin((TAU * t) / orbit.stretchPeriod + orbit.seed * 1.7);
  const tilt = ((orbit.tilt + 15 * Math.sin((TAU * t) / orbit.tiltPeriod + orbit.seed * 0.6)) * Math.PI) / 180;
  const psi = (TAU * t) / orbit.precession + orbit.seed;
  // Вся орбита (линия и значки) медленно поворачивается вокруг человека
  const roll = (orbit.roll * Math.PI) / 180 + (TAU * t) / orbit.rollPeriod;
  return { radius, stretch, cosTilt: Math.cos(tilt), sinTilt: Math.sin(tilt), cosPsi: Math.cos(psi), sinPsi: Math.sin(psi), cosRoll: Math.cos(roll), sinRoll: Math.sin(roll), size };
}

// ЕДИНСТВЕННАЯ функция, где считается точка орбиты. Линия и значки пользуются только ею (никаких отдельных трансформаций сцены):
// координаты от центра иллюстрации, глубина depth (+ к зрителю) и множитель перспективы k
function orbitPoint(p: OrbitParams, theta: number) {
  'worklet';
  const px = Math.cos(theta) * p.radius * p.stretch;
  const py = Math.sin(theta) * p.radius;
  // наклон вокруг X
  const y1 = py * p.cosTilt;
  const z1 = py * p.sinTilt;
  // прецессия вокруг вертикальной оси
  const x2 = px * p.cosPsi + z1 * p.sinPsi;
  const depth = -px * p.sinPsi + z1 * p.cosPsi;
  // перспектива и поворот в плоскости экрана
  const k = (p.size * 3) / (p.size * 3 - depth);
  const sx = x2 * k;
  const sy = y1 * k;
  return { x: sx * p.cosRoll - sy * p.sinRoll, y: sx * p.sinRoll + sy * p.cosRoll, depth, k };
}

const DOTS: readonly Dot[] = [
  { orbit: 0, phase: 0, size: 0.17, tone: 'primary', icon: 'feed', breath: 0 },
  { orbit: 0, phase: 3.3, size: 0.13, tone: 'tint', icon: 'chat', breath: 1.3 },
  { orbit: 1, phase: 1.2, size: 0.15, tone: 'tint', icon: 'mic', breath: 2.1 },
  { orbit: 1, phase: 4.4, size: 0.18, tone: 'primary', icon: 'map', breath: 0.7 },
  { orbit: 2, phase: 0.4, size: 0.12, tone: 'muted', icon: 'event', breath: 3.0 },
  { orbit: 2, phase: 3.6, size: 0.1, tone: 'tint', icon: null, breath: 1.9 },
  { orbit: 1, phase: 5.6, size: 0.09, tone: 'muted', icon: null, breath: 2.6 },
];

export function Emblem({ size = 260 }: { size?: number }) {
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  const time = useSharedValue(0);
  // Наклон телефона в градусах (уже сглаженный) для параллакса
  const tiltX = useSharedValue(0);
  const tiltY = useSharedValue(0);

  useFrameCallback((frame) => {
    time.value = (frame.timeSinceFirstFrame ?? 0) / 1000;
  });

  useEffect(() => {
    if (reduceMotion) return;
    let subscription: { remove: () => void } | null = null;
    let cancelled = false;
    // Датчик движения: на устройствах без датчика (и в браузере на компьютере) просто остаётся неподвижная сцена
    void (async () => {
      try {
        const { DeviceMotion } = await import('expo-sensors');
        if (cancelled || !(await DeviceMotion.isAvailableAsync())) return;
        DeviceMotion.setUpdateInterval(33);
        subscription = DeviceMotion.addListener((data) => {
          const rotation = data.rotation;
          if (!rotation) return;
          const clamp = (v: number) => Math.max(-10, Math.min(10, v));
          // beta — наклон вперёд-назад, gamma — влево-вправо (радианы); 0 — телефон держат под комфортным углом
          tiltX.value = withSpring(clamp(((rotation.beta - 0.9) * 180) / Math.PI), { damping: 20, stiffness: 90 });
          tiltY.value = withSpring(clamp((rotation.gamma * 180) / Math.PI), { damping: 20, stiffness: 90 });
        });
      } catch {
        // Нет датчика — не страшно
      }
    })();
    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [reduceMotion, tiltX, tiltY]);

  const scene = useAnimatedStyle(() => ({
    transform: [{ perspective: 900 }, { rotateX: `${-tiltX.value}deg` }, { rotateY: `${tiltY.value}deg` }],
  }));
  // Человек слегка парит вверх-вниз (2–3 px, медленно); при «Уменьшении движения» — лёгкое покачивание
  const core = useAnimatedStyle(() => ({ transform: [{ translateY: Math.sin(time.value * (reduceMotion ? 0.7 : 0.9)) * (reduceMotion ? 1.5 : 2.5) }] }));

  // Один «кадр данных» на всё: параметры орбит, из которых и линии, и значки берут точки (одно время, один расчёт)
  const params = useDerivedValue(() => {
    const t = reduceMotion ? 0 : time.value;
    return ORBITS.map((orbit) => orbitParams(orbit, t, size));
  });

  const coreSize = size * 0.3;
  const toneColor = (tone: Tone) => (tone === 'primary' ? colors.primary : tone === 'tint' ? colors.accentTint : colors.muted);
  const iconColor = (tone: Tone) => (tone === 'primary' ? colors.onPrimary : colors.textPrimary);

  return (
    <View accessibilityRole="image" accessibilityLabel={t('ui.emblem.label')} style={{ width: size, height: size }}>
      <Animated.View style={[StyleSheet.absoluteFill, scene]}>
        {/* Линии орбит: короткие отрезки между соседними точками orbitPoint. Дальняя часть бледнее и под человеком, ближняя ярче и над ним */}
        {ORBITS.flatMap((_orbit, orbit) => Array.from({ length: SEGMENTS }, (_, segment) => <OrbitSegment key={`${orbit}-${segment}`} orbit={orbit} segment={segment} params={params} size={size} color={colors.textSecondary} />))}

        <Animated.View style={[styles.core, core, { width: coreSize, height: coreSize, borderRadius: coreSize / 2, left: (size - coreSize) / 2, top: (size - coreSize) / 2, backgroundColor: colors.primary, zIndex: 5 }]}>
          {/* Простой силуэт человека: голова и плечи */}
          <View style={{ width: coreSize * 0.26, height: coreSize * 0.26, borderRadius: coreSize * 0.13, backgroundColor: colors.onPrimary, marginBottom: 3 }} />
          <View style={{ width: coreSize * 0.5, height: coreSize * 0.24, borderTopLeftRadius: coreSize * 0.25, borderTopRightRadius: coreSize * 0.25, backgroundColor: colors.onPrimary }} />
        </Animated.View>

        {DOTS.map((dot, index) => (
          <OrbitDot key={index} dot={dot} size={size} time={time} params={params} reduceMotion={reduceMotion} color={toneColor(dot.tone)} icon={dot.icon ? <OrbitIcon name={dot.icon} color={iconColor(dot.tone)} size={size * dot.size * 0.52} /> : null} />
        ))}
      </Animated.View>
    </View>
  );
}

type Frame = SharedValue<OrbitParams[]>;

// Один отрезок линии орбиты: тонкий (1 px) прямоугольник между точками orbitPoint(угол i) и orbitPoint(угол i+1)
function OrbitSegment({ orbit, segment, params, size, color }: { orbit: number; segment: number; params: Frame; size: number; color: string }) {
  const style = useAnimatedStyle(() => {
    const p = params.value[orbit]!;
    const a = orbitPoint(p, (segment / SEGMENTS) * TAU);
    const b = orbitPoint(p, ((segment + 1) / SEGMENTS) * TAU);
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const depth = (a.depth + b.depth) / 2;
    // 0 — дальняя сторона, 1 — ближняя
    const near = Math.max(0, Math.min(1, 0.5 + depth / (2 * p.radius)));
    return {
      opacity: 0.18 + 0.42 * near,
      zIndex: depth > 0 ? 6 : 0,
      transform: [{ translateX: mx }, { translateY: my }, { rotate: `${Math.atan2(b.y - a.y, b.x - a.x)}rad` }, { scaleX: Math.hypot(b.x - a.x, b.y - a.y) + 0.6 }],
    };
  });
  return <Animated.View pointerEvents="none" style={[styles.segment, style, { left: size / 2 - 0.5, top: size / 2 - 0.5, backgroundColor: color }]} />;
}

type OrbitDotProps = { dot: Dot; size: number; time: SharedValue<number>; params: Frame; reduceMotion: boolean; color: string; icon: React.ReactNode };

function OrbitDot({ dot, size, time, params, reduceMotion, color, icon }: OrbitDotProps) {
  const orbit = ORBITS[dot.orbit]!;
  const diameter = size * dot.size;

  const style = useAnimatedStyle(() => {
    const p = params.value[dot.orbit]!;
    // Положение на орбите по «уравнению центра»: быстрее на ближней стороне, медленнее на дальней, как у планет
    const mean = dot.phase + (reduceMotion ? 0 : time.value * orbit.speed);
    const theta = mean - 2 * ECCENTRICITY * Math.cos(mean);
    const point = orbitPoint(p, theta);
    // Глубина из той же функции: 1 — ближняя сторона орбиты, 0 — дальняя
    const near = Math.max(0, Math.min(1, 0.5 + point.depth / (2 * p.radius)));
    const breathing = reduceMotion ? 1 : 1 + 0.06 * Math.sin(time.value * 1.6 + dot.breath);
    // Центр значка ровно на линии: сам значок стоит центром в середине иллюстрации (left/top минус половина размера), дальше — только сдвиг в точку
    return {
      opacity: 0.45 + 0.55 * near,
      zIndex: point.depth > 0 ? 10 : 1,
      transform: [{ translateX: point.x }, { translateY: point.y }, { scale: (0.72 + 0.4 * near) * point.k * breathing }],
    };
  });

  return (
    <Animated.View style={[styles.dot, style, { width: diameter, height: diameter, borderRadius: diameter / 2, left: size / 2 - diameter / 2, top: size / 2 - diameter / 2, backgroundColor: color }]}>
      {icon}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  segment: { position: 'absolute', width: 1, height: 1 },
  core: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
});
