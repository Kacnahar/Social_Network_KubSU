import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTabBarSpace } from '../../ui/components';
import { useColors, useReduceMotion } from '../../ui/theme';
import { MapChrome } from './MapChrome';
import { createControls, type MapMode } from './controls';
import { STICK_RADIUS, createGestures, type StickView } from './gestures';
import { zoomOrbit } from './orbit';
import { Scene } from './Scene';
import { onMiniMap, placeAt, type Place } from './places';
import { MODEL_VERSION, canStand } from './terrain';
import type { Where } from './searchIndex';

export function Map3DScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  // Сколько места снизу занимает нижнее меню: джойстик и мини-карта поднимаются над ним (отступ 12 px)
  const space = useTabBarSpace();
  const reduceMotion = useReduceMotion();
  const controls = useMemo(createControls, []);
  const [mode, setMode] = useState<MapMode>(controls.mode);
  const [stick, setStick] = useState<StickView>(null);
  const [note, setNote] = useState<string | null>(null);
  const [load, setLoad] = useState<'loading' | 'ready' | 'error'>('loading');
  const view = useRef({ width: 1, height: 1 });
  // «Где я»: место, точка и направление взгляда для подсказки и мини-карты. Обновляется 5 раз в секунду, а не каждый кадр
  const [here, setHere] = useState<{ place: Place; x: number; y: number; yaw: number }>(() => {
    const place = placeAt(controls.position, 0);
    return { place, ...onMiniMap(place.map, controls.position), yaw: controls.yaw };
  });
  useEffect(() => {
    const timer = setInterval(() => {
      const place = placeAt(controls.position, controls.feet);
      const spot = onMiniMap(place.map, controls.position);
      setHere((old) =>
        old.place.label === place.label && Math.abs(old.x - spot.x) < 0.004 && Math.abs(old.y - spot.y) < 0.004 && Math.abs(old.yaw - controls.yaw) < 0.03
          ? old
          : { place, ...spot, yaw: controls.yaw },
      );
    }, 200);
    return () => clearInterval(timer);
  }, [controls]);
  const shift = useRef(false);

  const gestures = useMemo(
    () =>
      createGestures(controls, {
        onStick: setStick,
        onTap: (x, y) => {
          const point = controls.pick?.(x, y);
          if (!point) return;
          if (!canStand(point)) {
            setNote('Сюда пока нельзя: выберите место на улице внутри территории');
            return;
          }
          setNote(null);
          controls.position = point;
          controls.snapHeight = 0;
          controls.yaw = controls.orbit.azimuth;
          controls.pitch = 0;
          controls.mode = 'walk';
          setMode('walk');
        },
      }),
    [controls],
  );

  // Быстрый перенос в известное место: сразу в «Прогулку», лицом к цели
  const goTo = (place: Where) => {
    gestures.reset();
    setNote(null);
    controls.position = { ...place.position };
    controls.snapHeight = place.height ?? 0;
    controls.yaw = place.yaw;
    controls.pitch = place.pitch ?? 0;
    controls.mode = 'walk';
    setMode('walk');
  };

  const changeMode = (next: MapMode) => {
    if (next === controls.mode) return;
    gestures.reset();
    setNote(null);
    if (next === 'top') {
      // Камера поднимается над тем местом, где человек стоял
      controls.orbit = { x: controls.position.x, z: controls.position.z, distance: 230, azimuth: controls.yaw, tilt: 0.95 };
    }
    controls.mode = next;
    setMode(next);
  };

  // Переход из Афиши («На карте»): ?mode=top открывает вид сверху, ?eventId= и ?place= — какое событие и где оно.
  // Точку мероприятия карта пока не показывает: когда у событий появится метка места, по ним можно будет навести камеру.
  // at — время нажатия, чтобы повторное «На карте» снова сработало
  const params = useLocalSearchParams<{ mode?: string; eventId?: string; place?: string; at?: string }>();
  useEffect(() => {
    if (params.mode === 'top') changeMode('top');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.mode, params.eventId, params.at]);

  // В браузере на компьютере: клавиатура для ходьбы, колесо для приближения, Shift + мышь — поворот и наклон
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const down = (event: KeyboardEvent) => {
      shift.current = event.shiftKey;
      controls.keys.add(event.code);
    };
    const up = (event: KeyboardEvent) => {
      shift.current = event.shiftKey;
      controls.keys.delete(event.code);
    };
    const wheel = (event: WheelEvent) => {
      if (controls.mode === 'top') controls.orbit = zoomOrbit(controls.orbit, Math.exp(-event.deltaY * 0.0015));
    };
    const blur = () => controls.keys.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('wheel', wheel, { passive: true });
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('blur', blur);
    };
  }, [controls]);

  // Только при разработке в браузере: доступ к управлению из консоли, чтобы ставить камеру в точку для проверки
  useEffect(() => {
    if (__DEV__ && Platform.OS === 'web') (globalThis as { __map3d?: unknown }).__map3d = controls;
  }, [controls]);

  const onLayout = (event: LayoutChangeEvent) => {
    view.current = { width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height };
  };
  const onTouch = (event: GestureResponderEvent) => {
    gestures.handle(event.nativeEvent.touches, view.current, Date.now(), shift.current);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Scene controls={controls} reduceMotion={reduceMotion} onReady={() => setLoad('ready')} onError={() => setLoad('error')} />
      </View>

      {/* Один слой ловит все пальцы сразу: так джойстик и поворот головы работают одновременно */}
      <View
        style={StyleSheet.absoluteFill}
        onLayout={onLayout}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={onTouch}
        onResponderStart={onTouch}
        onResponderMove={onTouch}
        onResponderEnd={onTouch}
        onResponderRelease={onTouch}
        onResponderTerminate={() => gestures.reset()}
        accessibilityLabel={mode === 'walk' ? 'Трёхмерная карта, режим прогулки' : 'Трёхмерная карта, вид сверху'}
      />

      {mode === 'walk' ? (
        <View
          pointerEvents="none"
          style={[
            styles.stick,
            { borderColor: colors.glassBorder, backgroundColor: colors.glassTint },
            stick ? { left: stick.originX - STICK_RADIUS, top: stick.originY - STICK_RADIUS, opacity: 1 } : { left: insets.left + 28, bottom: space + 12, opacity: 0.55 },
          ]}
        >
          <View style={[styles.knob, { backgroundColor: colors.card, shadowColor: colors.shadow }, stick && { transform: [{ translateX: stick.knobX }, { translateY: stick.knobY }] }]} />
        </View>
      ) : null}

      <MapChrome
        mode={mode}
        onMode={changeMode}
        onGo={goTo}
        here={load === 'ready' ? here.place.label : null}
        loading={load === 'loading' ? 'Загружаем карту…' : load === 'error' ? 'Не получилось загрузить карту. Проверьте интернет' : null}
        note={note}
        top={insets.top + 8}
      />

      {mode === 'walk' && load === 'ready' ? (
        // Мини-карта: нажатие переключает в режим «Сверху»
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Мини-карта. Нажмите, чтобы смотреть сверху"
          onPress={() => changeMode('top')}
          style={[styles.mini, { width: MINI_WIDTH, height: (MINI_WIDTH * here.place.map.height) / here.place.map.width, bottom: space + 24, right: insets.right + 12, borderColor: colors.glassBorder }]}
        >
          <Image source={{ uri: `/map3d/${here.place.map.file}?v=${MODEL_VERSION}` }} style={StyleSheet.absoluteFill} resizeMode="stretch" />
          <View style={[styles.me, { left: `${here.x * 100}%`, top: `${here.y * 100}%`, transform: [{ translateX: -9 }, { translateY: -9 }, { rotate: `${here.yaw}rad` }] }]}>
            <View style={styles.meArrow} />
            <View style={styles.meDot} />
          </View>
        </Pressable>
      ) : null}

      <View pointerEvents="none" style={[styles.source, { bottom: space + 6, right: insets.right + 10 }]}>
        <Text style={[styles.sourceText, { color: colors.muted }]}>© участники OpenStreetMap</Text>
      </View>
    </View>
  );
}

const MINI_WIDTH = 132;

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  mini: { position: 'absolute', borderRadius: 12, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, backgroundColor: '#eee' },
  me: { position: 'absolute', width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  meDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#e02424', borderWidth: 1.5, borderColor: '#fff' },
  meArrow: {
    position: 'absolute',
    top: -7,
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderBottomWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#e02424',
  },
  stick: {
    position: 'absolute',
    width: STICK_RADIUS * 2,
    height: STICK_RADIUS * 2,
    borderRadius: STICK_RADIUS,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  knob: { width: 52, height: 52, borderRadius: 26, shadowOpacity: 1, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
  source: { position: 'absolute' },
  sourceText: { fontSize: 11, lineHeight: 14 },
});
