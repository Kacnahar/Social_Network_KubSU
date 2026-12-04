import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { Image } from 'react-native';
import { OverlayItemBody, type OverlayObject, type Place } from './StoryOverlayView';
import type { TrashAnim } from './StoryTrash';

// Холст редактора с ОДНИМ жестом на весь экран (Pan + Pinch + Rotation вместе), как в Instagram:
// • при первом касании ищем объект под пальцем (с учётом поворота и масштаба, верхний слой в приоритете) и дальше все
//   изменения применяем только к нему, пока не подняты все пальцы; остальные объекты касания не получают;
// • второй палец может лежать где угодно (на пустом месте или на другом объекте) — он только масштабирует и вращает выбранный объект;
// • касание пустого места ничего не двигает, а щипок по пустому месту работает с последним выбранным объектом;
// • выбранный объект поднимается на верхний слой.
// Положение каждого объекта хранится в общей таблице `xf` (пиксели от центра экрана) и меняется прямо на потоке анимации,
// а в состояние React записывается только в конце жеста.

type Xf = { x: number; y: number; s: number; r: number };
type Table = Record<string, Xf>;
type Sizes = Record<string, { w: number; h: number }>;

// Главное фото — тоже слой, но всегда самый нижний, его нельзя удалить (корзина при его перетаскивании не появляется)
export const PHOTO_ID = '__photo__';
export type CanvasPhoto = { uri: string; width: number; height: number; place: Place };

export type CanvasTrash = { x: number; y: number; radius: number; anim: TrashAnim };

type Props = {
  photo: CanvasPhoto | null;
  objects: OverlayObject[];
  width: number;
  height: number;
  disabled: boolean;
  trash: CanvasTrash;
  onCommit: (id: string, place: Place) => void;
  onRemove: (id: string) => void;
  onFront: (id: string) => void;
};

const light = () => {
  if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
};
const medium = () => {
  if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
};
const MIN_HALF = 24; // даже у мелкого объекта цель для пальца не меньше ~48 px

export function StoryCanvas({ photo, objects, width, height, disabled, trash, onCommit, onRemove, onFront }: Props) {
  const xf = useSharedValue<Table>({});
  const sizes = useSharedValue<Sizes>({});
  const order = useSharedValue<string[]>([]);
  const target = useSharedValue(''); // объект, которым сейчас управляют
  const last = useSharedValue(''); // последний выбранный (для щипка по пустому месту)
  const pinchId = useSharedValue('');
  const rotId = useSharedValue('');
  const shrink = useSharedValue(0); // 0..1: палец над корзиной → слой сжат
  const gone = useSharedValue(0); // 0..1: слой втягивается в корзину
  const moved = useSharedValue(false);
  const deleting = useSharedValue(false);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const startS = useSharedValue(1);
  const startR = useSharedValue(0);
  const startPinchS = useSharedValue(1);
  const startRotR = useSharedValue(0);
  const { drag, over, shake } = trash.anim;

  // Новые объекты получают положение из их долей экрана; удалённые убираем из таблицы
  useEffect(() => {
    const next: Table = {};
    if (photo) next[PHOTO_ID] = xf.value[PHOTO_ID] ?? { x: (photo.place.x - 0.5) * width, y: (photo.place.y - 0.5) * height, s: photo.place.scale, r: photo.place.rotation };
    for (const item of objects) next[item.id] = xf.value[item.id] ?? { x: (item.x - 0.5) * width, y: (item.y - 0.5) * height, s: item.scale, r: item.rotation };
    xf.value = next;
    // Главное фото всегда первое в списке, то есть самое нижнее
    order.value = [...(photo ? [PHOTO_ID] : []), ...objects.map((item) => item.id)];
  }, [objects, photo, width, height, xf, order]);

  // Положение держим в пределах, которые принимает сервер (−0.5…1.5 доли экрана)
  const clamp = (v: number) => Math.max(-0.45, Math.min(1.45, v));
  const commit = (id: string, x: number, y: number, s: number, r: number) => onCommit(id, { x: clamp(0.5 + x / width), y: clamp(0.5 + y / height), scale: s, rotation: r });
  const front = (id: string) => onFront(id);
  const removeNow = (id: string) => {
    onRemove(id);
    // Сбрасываем состояние после того, как объект ушёл с экрана
    requestAnimationFrame(() => {
      gone.value = 0;
      shrink.value = 0;
      target.value = '';
      deleting.value = false;
    });
  };

  // Какой объект под точкой (x, y): сверху вниз, с обратным поворотом и масштабом
  const hit = (x: number, y: number) => {
    'worklet';
    const ids = order.value;
    for (let i = ids.length - 1; i >= 0; i--) {
      const id = ids[i]!;
      const t = xf.value[id];
      const sz = sizes.value[id];
      if (!t || !sz) continue;
      const dx = x - (width / 2 + t.x);
      const dy = y - (height / 2 + t.y);
      const c = Math.cos(t.r);
      const s = Math.sin(t.r);
      const lx = (dx * c + dy * s) / t.s;
      const ly = (-dx * s + dy * c) / t.s;
      if (Math.abs(lx) <= Math.max(sz.w / 2, MIN_HALF) && Math.abs(ly) <= Math.max(sz.h / 2, MIN_HALF)) return id;
    }
    return '';
  };
  const patch = (id: string, change: Partial<Xf>) => {
    'worklet';
    const cur = xf.value[id];
    if (!cur) return;
    xf.value = { ...xf.value, [id]: { ...cur, ...change } };
  };

  const pan = Gesture.Pan()
    .enabled(!disabled)
    .minDistance(0)
    .onStart((event) => {
      moved.value = false;
      const id = hit(event.x, event.y);
      target.value = id;
      if (id === '') return;
      last.value = id;
      const t = xf.value[id]!;
      startX.value = t.x;
      startY.value = t.y;
      if (id !== PHOTO_ID) runOnJS(front)(id);
    })
    .onUpdate((event) => {
      const id = target.value;
      if (id === '' || deleting.value) return;
      patch(id, { x: startX.value + event.translationX, y: startY.value + event.translationY });
      // Главное фото не удаляется: ни корзины, ни сжатия при его перетаскивании
      if (id === PHOTO_ID) return;
      if (!moved.value && Math.hypot(event.translationX, event.translationY) > 4) {
        moved.value = true;
        drag.value = withSpring(1, { damping: 15, stiffness: 190, mass: 0.7 });
      }
      if (!moved.value) return;
      // Над корзиной считаем по пальцу, а не по центру слоя
      const isOver = Math.hypot(event.x - trash.x, event.y - trash.y) < trash.radius;
      const wasOver = shrink.value > 0.5 || over.value > 0.5;
      if (isOver && !wasOver) {
        shrink.value = withSpring(1, { damping: 12, stiffness: 320, mass: 0.6 });
        over.value = withSpring(1, { damping: 11, stiffness: 260, mass: 0.6 });
        runOnJS(light)();
      } else if (!isOver && wasOver) {
        shrink.value = withSpring(0, { damping: 14, stiffness: 260, mass: 0.6 });
        over.value = withTiming(0, { duration: 180, easing: Easing.out(Easing.quad) });
      }
    })
    .onEnd(() => {
      const id = target.value;
      if (id === '') return;
      const t = xf.value[id];
      if (moved.value && shrink.value > 0.5 && t) {
        // Втянуть слой в корзину, захлопнуть крышку, покачать корзину и убрать её вниз
        deleting.value = true;
        gone.value = withTiming(1, { duration: 220, easing: Easing.in(Easing.quad) }, (finished) => {
          if (finished) runOnJS(removeNow)(id);
        });
        over.value = withTiming(0, { duration: 130 });
        shake.value = withSequence(withTiming(0.2, { duration: 60 }), withTiming(-0.2, { duration: 90 }), withTiming(0.1, { duration: 70 }), withTiming(0, { duration: 70 }));
        drag.value = withDelay(330, withTiming(0, { duration: 240, easing: Easing.in(Easing.quad) }));
        runOnJS(medium)();
      } else if (t) {
        runOnJS(commit)(id, t.x, t.y, t.s, t.r);
      }
    })
    .onFinalize(() => {
      // Отпустили мимо корзины: она уезжает вниз, слой пружиной возвращается к своему размеру
      if (!deleting.value) {
        shrink.value = withSpring(0, { damping: 14, stiffness: 260 });
        over.value = withTiming(0, { duration: 180 });
        drag.value = withTiming(0, { duration: 220, easing: Easing.in(Easing.quad) });
        target.value = '';
      }
      moved.value = false;
    });

  const pinch = Gesture.Pinch()
    .enabled(!disabled)
    .onStart(() => {
      const id = target.value !== '' ? target.value : last.value !== '' ? last.value : PHOTO_ID;
      pinchId.value = id;
      startPinchS.value = xf.value[id]?.s ?? 1;
    })
    .onUpdate((event) => {
      const id = pinchId.value;
      if (id === '' || deleting.value) return;
      const lo = id === PHOTO_ID ? 0.5 : 0.2;
      const hi = id === PHOTO_ID ? 5 : 8;
      patch(id, { s: Math.max(lo, Math.min(hi, startPinchS.value * event.scale)) });
    })
    .onEnd(() => {
      const id = pinchId.value;
      const t = xf.value[id];
      if (id !== '' && t && !deleting.value) runOnJS(commit)(id, t.x, t.y, t.s, t.r);
    });

  const rotate = Gesture.Rotation()
    .enabled(!disabled)
    .onStart(() => {
      const id = target.value !== '' ? target.value : last.value !== '' ? last.value : PHOTO_ID;
      rotId.value = id;
      startRotR.value = xf.value[id]?.r ?? 0;
    })
    .onUpdate((event) => {
      const id = rotId.value;
      if (id === '' || deleting.value) return;
      patch(id, { r: startRotR.value + event.rotation });
    })
    .onEnd(() => {
      const id = rotId.value;
      const t = xf.value[id];
      if (id !== '' && t && !deleting.value) runOnJS(commit)(id, t.x, t.y, t.s, t.r);
    });

  const gesture = Gesture.Simultaneous(pan, pinch, rotate);

  return (
    <>
      {photo ? (
        <Layered id={PHOTO_ID} width={width} height={height} xf={xf} sizes={sizes} target={target} shrink={shrink} gone={gone} trash={trash}>
          <Image source={{ uri: photo.uri }} resizeMode="stretch" style={{ width, height: (width * photo.height) / photo.width }} />
        </Layered>
      ) : null}
      {objects.map((item) => (
        <Layered key={item.id} id={item.id} width={width} height={height} xf={xf} sizes={sizes} target={target} shrink={shrink} gone={gone} trash={trash}>
          <OverlayItemBody item={item} width={width} />
        </Layered>
      ))}
      <GestureDetector gesture={gesture}>
        <View style={styles.touch} />
      </GestureDetector>
    </>
  );
}

type ObjectProps = {
  id: string;
  children: React.ReactNode;
  width: number;
  height: number;
  xf: SharedValue<Table>;
  sizes: SharedValue<Sizes>;
  target: SharedValue<string>;
  shrink: SharedValue<number>;
  gone: SharedValue<number>;
  trash: CanvasTrash;
};

function Layered({ id, children, width, height, xf, sizes, target, shrink, gone, trash }: ObjectProps) {
  const style = useAnimatedStyle(() => {
    const t = xf.value[id];
    if (!t) return { opacity: 0 };
    let x = t.x;
    let y = t.y;
    let k = 1;
    let opacity = 1;
    if (target.value === id) {
      // Размер и прозрачность меняются ТОЛЬКО когда палец над корзиной: ~30% и полупрозрачный
      k = 1 - 0.7 * shrink.value;
      opacity = 1 - 0.5 * shrink.value;
      // При удалении слой втягивается в центр корзины и исчезает
      x = t.x + (trash.x - width / 2 - t.x) * gone.value;
      y = t.y + (trash.y - height / 2 - t.y) * gone.value;
      k *= 1 - gone.value;
      opacity *= 1 - gone.value;
    }
    return { opacity, transform: [{ translateX: x }, { translateY: y }, { rotate: `${t.r}rad` }, { scale: t.s * k }] };
  });
  return (
    <View pointerEvents="none" style={[styles.layer, { width, height }]}>
      <Animed style={style} onSize={(w, h) => (sizes.value = { ...sizes.value, [id]: { w, h } })}>
        {children}
      </Animed>
    </View>
  );
}

function Animed({ style, onSize, children }: { style: object; onSize: (w: number, h: number) => void; children: React.ReactNode }) {
  return (
    <Animated.View style={style} onLayout={(event) => onSize(event.nativeEvent.layout.width, event.nativeEvent.layout.height)}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 0, top: 0, alignItems: 'center', justifyContent: 'center' },
  touch: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
});
