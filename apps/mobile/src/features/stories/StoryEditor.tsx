import type { StoryOverlay, StoryVisibility } from '@app/shared';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../../i18n';
import { BackIcon, PencilIcon } from '../../ui/icons';
import { showToast } from '../../ui/toastStore';
import { darkColors, type, rounded } from '../../ui/theme';
import type { Gif } from '../gif/gifs';
import { GifSheet } from '../gif/GifPicker';
import { CHROME_ICON, ChromeButton, EdgeScrim, chromeText } from './StoryChrome';
import { ColorRow, VerticalSlider } from './StoryControls';
import { PHOTO_ID, StoryCanvas } from './StoryCanvas';
import { BrushGlyph, PhotoIcon, UndoIcon } from './StoryIcons';
import { StoryTrash, useTrashAnimation } from './StoryTrash';
import { PhotoBackdrop, StrokesLayer, type OverlayObject, type Place, type StrokeItem } from './StoryOverlayView';
import { MusicPicker, TagPicker } from './StoryPickers';
import { StoryTextComposer } from './StoryTextComposer';
import { newItemId, sliderToValue, valueToSlider } from './storyOverlay';
import { Image } from 'react-native';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { ForceScheme } from '../../ui/theme';
import { VISIBILITY_OPTIONS, VisibilityIcon, useStoryVisibility, visibilityLabel } from './storyVisibility';

// Редактор истории: фото на весь экран (его тоже можно двигать, увеличивать и вертеть), справа Aa, рисование, GIF, музыка, отметка.
// Каждый объект тянется одним пальцем, щипком меняет размер, двумя пальцами вращается; если дотащить до корзины внизу — удаляется.
// Объекты не впечатываются в картинку, а сохраняются отдельно (stories.overlay), фото остаётся исходным.
const D = darkColors;
type Brush = 'pen' | 'marker' | 'neon' | 'eraser';
const BRUSHES: readonly Brush[] = ['pen', 'marker', 'neon', 'eraser'];
const BRUSH_LABEL: Record<Brush, string> = {
  get pen() { return t('stories.editor.pen'); },
  get marker() { return t('stories.editor.marker'); },
  get neon() { return t('stories.editor.neon'); },
  get eraser() { return t('stories.editor.eraser'); },
};
const TRASH_RADIUS = 64;

type Props = {
  uri: string;
  publishing: boolean;
  onBack: () => void;
  // overlay: пропорции экрана, объекты и (если двигали) положение главного фото
  // Фото-слои в overlay ещё с пустым mediaId: загрузкой занимается StoryFlow, адрес на телефоне лежит в поле uri
  onPublish: (result: { overlay: StoryOverlay | null; visibility: StoryVisibility }) => void;
};

export function StoryEditor({ uri, publishing, onBack, onPublish }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height: windowHeight } = useWindowDimensions();
  // Высота холста фиксирована при открытии: клавиатура (на Android окно сжимается) не должна двигать и менять размер истории
  const [height] = useState(windowHeight);
  const [photo, setPhoto] = useState<Place>({ x: 0.5, y: 0.5, scale: 1, rotation: 0 });
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [visibility, setVisibility] = useStoryVisibility();
  const visAnchor = useAnchor();
  const [visAt, setVisAt] = useState<Rect | null>(null);
  const [objects, setObjects] = useState<OverlayObject[]>([]);
  const [strokes, setStrokes] = useState<StrokeItem[]>([]);
  const [live, setLive] = useState<StrokeItem | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [brush, setBrush] = useState<Brush>('pen');
  const [color, setColor] = useState('#FFFFFF');
  const [thickness, setThickness] = useState(0.3);
  const [composing, setComposing] = useState(false);
  const [gifOpen, setGifOpen] = useState(false);
  const [tagOpen, setTagOpen] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const liveRef = useRef<StrokeItem | null>(null);

  // Размеры главного фото нужны, чтобы вписать его по ширине экрана
  useEffect(() => {
    setFailed(false);
    let alive = true;
    // Не дождались размера за 10 секунд — считаем, что фото не открылось
    const timer = setTimeout(() => alive && setFailed(true), 10000);
    Image.getSize(
      uri,
      (w, h) => {
        if (!alive) return;
        clearTimeout(timer);
        if (w > 0 && h > 0) setSize({ width: w, height: h });
        else setFailed(true);
      },
      () => {
        if (!alive) return;
        clearTimeout(timer);
        setFailed(true);
      },
    );
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [uri]);

  const penWidth = () => sliderToValue(thickness, 3, 22);
  const trashCenter = { x: width / 2, y: height - insets.bottom - 70 };
  const trashAnim = useTrashAnimation();
  const trash = { x: trashCenter.x, y: trashCenter.y, radius: TRASH_RADIUS, anim: trashAnim };
  // Пока тянут слой, кнопки и панели плавно исчезают
  const chromeFade = useAnimatedStyle(() => ({ opacity: 1 - trashAnim.drag.value }));
  const remove = (id: string) => setObjects((current) => current.filter((item) => item.id !== id));
  // Выбранный объект поднимается на верхний слой
  const bringToFront = (id: string) =>
    setObjects((current) => {
      const index = current.findIndex((item) => item.id === id);
      if (index < 0 || index === current.length - 1) return current;
      return [...current.slice(0, index), ...current.slice(index + 1), current[index]!];
    });

  const place = (type: 'center' | 'upper') => ({ x: 0.5, y: type === 'upper' ? 0.35 : 0.5, scale: 1, rotation: 0 });
  const add = (item: OverlayObject) => setObjects((current) => [...current, item]);
  const move = (id: string, next: Place) => (id === PHOTO_ID ? setPhoto(next) : setObjects((current) => current.map((item) => (item.id === id ? { ...item, ...next } : item))));

  // ——— Рисование ———
  const toFraction = (x: number, y: number): [number, number] => [x / width, y / height];
  const beginStroke = (x: number, y: number) => {
    if (brush === 'eraser') return eraseAt(x, y);
    const stroke: StrokeItem = { type: 'stroke', id: newItemId(), tool: brush, color, width: penWidth(), points: [toFraction(x, y)] };
    liveRef.current = stroke;
    setLive(stroke);
  };
  const moveStroke = (x: number, y: number) => {
    if (brush === 'eraser') return eraseAt(x, y);
    const current = liveRef.current;
    if (!current || current.points.length >= 600) return;
    const last = current.points[current.points.length - 1]!;
    if (Math.hypot((last[0] - x / width) * width, (last[1] - y / height) * height) < 2) return;
    const next = { ...current, points: [...current.points, toFraction(x, y)] };
    liveRef.current = next;
    setLive(next);
  };
  const endStroke = () => {
    const done = liveRef.current;
    liveRef.current = null;
    setLive(null);
    if (done) setStrokes((current) => [...current, done]);
  };
  // Ластик убирает линию целиком, если её коснулись
  const eraseAt = (x: number, y: number) => setStrokes((current) => current.filter((stroke) => !stroke.points.some(([px, py]) => Math.hypot(px * width - x, py * height - y) < 24)));

  const drawGesture = Gesture.Pan()
    .minDistance(0)
    .onBegin((event) => runOnJS(beginStroke)(event.x, event.y))
    .onUpdate((event) => runOnJS(moveStroke)(event.x, event.y))
    .onEnd(() => runOnJS(endStroke)())
    .onFinalize(() => runOnJS(endStroke)());

  const publish = () => {
    if (publishing) return;
    const items = [...strokes, ...objects];
    const moved = photo.x !== 0.5 || photo.y !== 0.5 || photo.scale !== 1 || photo.rotation !== 0;
    // overlay отправляем всегда: в нём пропорции экрана редактора, по ним зритель повторяет кадр
    onPublish({ overlay: { version: 1, aspect: Number((width / height).toFixed(4)), ...(moved ? { photo } : {}), items }, visibility });
  };

  const addGif = (gif: Gif) => {
    setGifOpen(false);
    add({ type: 'gif', id: newItemId(), gifUrl: gif.url ?? gif.previewUrl, title: gif.title, width: Math.max(1, Math.round(gif.width)), height: Math.max(1, Math.round(gif.height)), ...place('center') });
  };

  // Фото из галереи: можно выбрать несколько, каждое ложится отдельным слоем
  const addPhotos = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: 5, allowsEditing: false, quality: 0.9 });
      if (result.canceled) return;
      result.assets.forEach((asset, i) => {
        const item = { type: 'image', id: newItemId(), mediaId: '', uri: asset.uri, width: Math.max(1, Math.round(asset.width)), height: Math.max(1, Math.round(asset.height)), ...place('center'), y: 0.5 + i * 0.05, x: 0.5 + i * 0.03 };
        add(item as OverlayObject);
      });
    } catch {
      showToast(t('stories.editor.galleryFailed'));
    }
  };

  const top = insets.top + 8;

  return (
    <View style={[styles.root, { height, flexGrow: 0, flexShrink: 0, flexBasis: 'auto' }]}>
      {/* Холст: фото, рисунок и объекты */}
      <PhotoBackdrop uri={uri} width={width} height={height} />
      <StrokesLayer strokes={live ? [...strokes, live] : strokes} width={width} height={height} />
      <StoryCanvas photo={size ? { uri, width: size.width, height: size.height, place: photo } : null} objects={objects} width={width} height={height} disabled={drawing} trash={trash} onCommit={move} onRemove={remove} onFront={bringToFront} />

      {failed ? (
        <View style={styles.failed}>
          <Text style={[type.title, chromeText, { textAlign: 'center' }]}>{t('stories.editor.loadFailed')}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={t('stories.editor.pickOther')} onPress={onBack} style={({ pressed }) => [styles.publish, { marginRight: 0, opacity: pressed ? 0.85 : 1 }]}>
            <Text style={[type.headline, { color: '#111111' }]}>{t('stories.editor.pickOther')}</Text>
          </Pressable>
        </View>
      ) : null}

      <EdgeScrim edge="top" height={150} />
      <EdgeScrim edge="bottom" height={220} />

      {/* Слой рисования ловит касания, пока выбран карандаш */}
      {drawing ? (
        <GestureDetector gesture={drawGesture}>
          <View style={styles.drawLayer} />
        </GestureDetector>
      ) : null}

      {/* Верх */}
      {!drawing ? (
        <Animated.View pointerEvents="box-none" style={[styles.fade, chromeFade]}>
          <View pointerEvents="box-none" style={[styles.topRow, { paddingTop: top }]}>
            <ChromeButton label={t('stories.flow.backToCamera')} onPress={onBack}>
              <BackIcon color={CHROME_ICON} size={22} />
            </ChromeButton>
            <View style={styles.tools}>
              <ChromeButton label={t('stories.editor.addText')} onPress={() => setComposing(true)}>
                <Text style={[type.title, chromeText, { fontWeight: '800' }]}>Aa</Text>
              </ChromeButton>
              <ChromeButton label={t('stories.editor.draw')} onPress={() => setDrawing(true)}>
                <PencilIcon color={CHROME_ICON} size={22} />
              </ChromeButton>
              <ChromeButton label={t('stories.editor.addPhoto')} onPress={() => void addPhotos()}>
                <PhotoIcon color={CHROME_ICON} />
              </ChromeButton>
              <ChromeButton label={t('stories.editor.addGif')} onPress={() => setGifOpen(true)}>
                <Text style={[type.footnote, chromeText, { fontWeight: '900', letterSpacing: 0.3 }]}>GIF</Text>
              </ChromeButton>
              <ChromeButton label={t('stories.editor.music')} onPress={() => setMusicOpen(true)}>
                <Text style={[type.title, chromeText]}>♪</Text>
              </ChromeButton>
              <ChromeButton label={t('stories.editor.tag')} onPress={() => setTagOpen(true)}>
                <Text style={[type.title, chromeText, { fontWeight: '700' }]}>@</Text>
              </ChromeButton>
            </View>
          </View>

          <View pointerEvents="box-none" style={[styles.bottomRow, styles.publishRow, { paddingBottom: insets.bottom + 16 }]}>
            {/* Кто видит: без заливки, белая, с тенью — видна на любом фоне */}
            <Pressable
              ref={visAnchor.ref}
              accessibilityRole="button"
              accessibilityLabel={t('stories.visibility.whoSees', { who: visibilityLabel(visibility) })}
              hitSlop={8}
              onPress={() => visAnchor.measure(setVisAt)}
              style={({ pressed }) => [styles.visButton, { opacity: pressed ? 0.7 : 1 }]}
            >
              <VisibilityIcon id={visibility} color={CHROME_ICON} />
              <Text style={[type.headline, chromeText]}>{visibilityLabel(visibility)}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t('common.publish')} disabled={publishing} onPress={publish} style={({ pressed }) => [styles.publish, { opacity: publishing ? 0.5 : pressed ? 0.85 : 1 }]}>
              <Text style={[type.headline, { color: '#111111' }]}>{publishing ? t('stories.camera.publishing') : t('common.publish')}</Text>
            </Pressable>
          </View>
        </Animated.View>
      ) : (
        <>
          <View pointerEvents="box-none" style={[styles.topRow, { paddingTop: top }]}>
            <ChromeButton label={t('stories.editor.undoStroke')} disabled={strokes.length === 0} onPress={() => setStrokes((current) => current.slice(0, -1))}>
              <UndoIcon color={CHROME_ICON} size={22} />
            </ChromeButton>
            <View style={styles.brushes}>
              {BRUSHES.map((item) => (
                <ChromeButton key={item} label={BRUSH_LABEL[item]} active={brush === item} onPress={() => setBrush(item)}>
                  <BrushGlyph tool={item} />
                </ChromeButton>
              ))}
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={t('common.done')} onPress={() => setDrawing(false)} style={styles.doneButton}>
              <Text style={[type.headline, { color: '#111111' }]}>{t('common.done')}</Text>
            </Pressable>
          </View>
          <View pointerEvents="box-none" style={[styles.leftSlider, { top: height / 2 - 130 }]}>
            <VerticalSlider label={t('stories.editor.thickness')} value={thickness} onChange={setThickness} height={220} />
          </View>
          <View pointerEvents="box-none" style={[styles.bottomRow, { paddingBottom: insets.bottom + 16, alignItems: 'stretch' }]}>
            <ColorRow value={color} onChange={setColor} />
          </View>
        </>
      )}

      <StoryTrash x={trashCenter.x} y={trashCenter.y} anim={trashAnim} />

      {composing ? (
        <StoryTextComposer
          onCancel={() => setComposing(false)}
          onDone={(draft) => {
            setComposing(false);
            const { y, ...rest } = draft;
            add({ type: 'text', id: newItemId(), ...rest, ...place('upper'), y });
          }}
        />
      ) : null}

      <ForceScheme scheme="dark">
        <Popover visible={visAt !== null} anchor={visAt} onClose={() => setVisAt(null)}>
          {VISIBILITY_OPTIONS.map((option, i) => (
            <PopoverItem
              key={option.id}
              first={i === 0}
              title={option.label}
              icon={<VisibilityIcon id={option.id} color="#FFFFFF" />}
              selected={visibility === option.id}
              onPress={() => {
                setVisibility(option.id);
                setVisAt(null);
              }}
            />
          ))}
        </Popover>
      </ForceScheme>
      <GifSheet visible={gifOpen} title={t('stories.editor.addGif')} onClose={() => setGifOpen(false)} onPick={addGif} />
      <TagPicker
        visible={tagOpen}
        onClose={() => setTagOpen(false)}
        onPick={(person) => {
          setTagOpen(false);
          add({ type: 'tag', id: newItemId(), name: person.name, nickname: person.nickname || null, profileId: person.profileId ?? null, ...place('center') });
          showToast(t('stories.editor.tagged', { who: person.nickname ? `@${person.nickname}` : person.name }));
        }}
      />
      <MusicPicker
        visible={musicOpen}
        onClose={() => setMusicOpen(false)}
        onPick={(track) => {
          setMusicOpen(false);
          add({ type: 'music', id: newItemId(), title: track.title, artist: track.artist, ...place('center') });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: D.background, overflow: 'hidden' },
  failed: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 32 },
  fade: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  drawLayer: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  topRow: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 12 },
  tools: { alignItems: 'center', gap: 10 },
  brushes: { flexDirection: 'row', gap: 8 },
  doneButton: { minHeight: 44, paddingHorizontal: 16, ...rounded('lg'), backgroundColor: CHROME_ICON, alignItems: 'center', justifyContent: 'center' },
  leftSlider: { position: 'absolute', left: 4 },
  bottomRow: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'flex-end', paddingHorizontal: 0 },
  publishRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 14 },
  visButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 4 },
  publish: { minHeight: 48, paddingHorizontal: 22, marginRight: 16, ...rounded('lg'), backgroundColor: CHROME_ICON, alignItems: 'center', justifyContent: 'center' },
});
