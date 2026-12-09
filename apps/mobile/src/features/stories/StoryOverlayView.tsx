import { mediaPath, type STORY_TEXT_FONTS, type StoryOverlay, type StoryOverlayItem } from '@app/shared';
import type { ReactNode } from 'react';
import { Image, Platform, StyleSheet, Text, View, type TextStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { t } from '../../i18n';
import { mediaUrl } from '../../lib/api';
import { type, rounded } from '../../ui/theme';
import { scaledFont, textBackground } from './storyOverlay';

// Показ объектов редактора поверх фото (текст, рисунок, GIF, отметки, трек, сдвиг фото). Один и тот же код рисует и редактор, и просмотр:
// все положения в долях экрана, поэтому на любом экране история выглядит одинаково.

export type Place = { x: number; y: number; scale: number; rotation: number };
export type OverlayObject = Exclude<StoryOverlayItem, { type: 'stroke' }>;
export type StrokeItem = Extract<StoryOverlayItem, { type: 'stroke' }>;

const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
const mono = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });
const script = Platform.select({ ios: 'Snell Roundhand', android: 'cursive', default: 'cursive' });

// Шесть шрифтов текста: системные, поэтому ничего не нужно загружать
export type StoryFont = (typeof STORY_TEXT_FONTS)[number];
export const FONT_STYLE: Record<StoryFont, TextStyle> = {
  sans: { fontWeight: '600' },
  bold: { fontWeight: '900' },
  serif: { fontFamily: serif, fontWeight: '700' },
  mono: { fontFamily: mono, fontWeight: '600' },
  italic: { fontFamily: serif, fontStyle: 'italic', fontWeight: '600' },
  script: { fontFamily: script, fontWeight: '700' },
};

// Поставить объект центром в точку (x, y) в долях экрана с нужным масштабом и поворотом
export function Placed({ place, width, height, children }: { place: Place; width: number; height: number; children: ReactNode }) {
  return (
    <View pointerEvents="box-none" style={[styles.layer, { width, height }]}>
      <View style={{ transform: [{ translateX: (place.x - 0.5) * width }, { translateY: (place.y - 0.5) * height }, { rotate: `${place.rotation}rad` }, { scale: place.scale }] }}>{children}</View>
    </View>
  );
}

// Содержимое объекта без положения
export function OverlayItemBody({ item, width }: { item: OverlayObject; width: number }) {
  if (item.type === 'text') {
    const bg = textBackground(item.color, item.bg);
    return (
      <View style={[styles.textBox, { maxWidth: width * 0.84, backgroundColor: bg, paddingHorizontal: bg ? 10 : 2, paddingVertical: bg ? 5 : 0 }]}>
        <Text style={[FONT_STYLE[item.font], { color: item.color, fontSize: scaledFont(item.size, width), textAlign: item.align, textShadowColor: bg ? 'transparent' : 'rgba(0,0,0,0.35)', textShadowRadius: 3 }]}>{item.text}</Text>
      </View>
    );
  }
  if (item.type === 'gif') {
    const w = width * 0.5;
    const h = (w * item.height) / item.width;
    return item.gifUrl ? (
      <Image source={{ uri: item.gifUrl }} accessibilityLabel={`GIF: ${item.title}`} style={{ width: w, height: h, ...rounded('md') }} />
    ) : (
      // У тестовых GIF картинки нет — рисуем плитку с названием
      <View style={[styles.gifTile, { width: w, height: h }]}>
        <Text style={[type.headline, { color: '#FFFFFF' }]}>GIF</Text>
        <Text numberOfLines={1} style={[type.footnote, { color: 'rgba(255,255,255,0.85)' }]}>{item.title}</Text>
      </View>
    );
  }
  if (item.type === 'image') {
    // Фото-слой: в редакторе ещё лежит на телефоне (uri), в просмотре берётся с сервера
    const w = width * 0.62;
    const h = (w * item.height) / item.width;
    const src = (item as { uri?: string }).uri ?? mediaUrl(mediaPath(item.mediaId));
    return src ? <Image source={{ uri: src }} accessibilityLabel={t('stories.overlay.photo')} style={{ width: w, height: h, ...rounded('sm') }} /> : null;
  }
  if (item.type === 'tag') {
    return (
      <View style={styles.pill}>
        <Text style={[type.subhead, styles.pillText]}>@{item.nickname ?? item.name}</Text>
      </View>
    );
  }
  return (
    <View style={styles.pill}>
      <Text style={[type.subhead, styles.pillText]} numberOfLines={1}>
        ♪ {item.title} · {item.artist}
      </Text>
    </View>
  );
}

// Линии рисунка: ручка, маркер (шире и прозрачный), неон (яркая линия с мягким свечением)
export function StrokesLayer({ strokes, width, height }: { strokes: readonly StrokeItem[]; width: number; height: number }) {
  const scale = width / 360;
  return (
    <Svg pointerEvents="none" width={width} height={height} style={StyleSheet.absoluteFill}>
      {strokes.map((stroke) => {
        const d = stroke.points.length === 1 ? `M${stroke.points[0]![0] * width} ${stroke.points[0]![1] * height} l0.1 0.1` : stroke.points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${(x * width).toFixed(1)} ${(y * height).toFixed(1)}`).join(' ');
        const w = stroke.width * scale;
        const common = { d, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
        if (stroke.tool === 'neon') {
          return (
            <View key={stroke.id}>
              <Path {...common} stroke={stroke.color} strokeWidth={w * 2.4} opacity={0.22} />
              <Path {...common} stroke={stroke.color} strokeWidth={w * 1.5} opacity={0.45} />
              <Path {...common} stroke="#FFFFFF" strokeWidth={Math.max(1.5, w * 0.55)} />
            </View>
          );
        }
        if (stroke.tool === 'marker') return <Path key={stroke.id} {...common} stroke={stroke.color} strokeWidth={w * 1.8} opacity={0.5} />;
        return <Path key={stroke.id} {...common} stroke={stroke.color} strokeWidth={w} />;
      })}
    </Svg>
  );
}

// Фон под главным фото, как в Instagram: размытая и затемнённая копия того же фото (на вебе размытия нет — остаётся затемнение)
export function PhotoBackdrop({ uri, width, height }: { uri: string; width: number; height: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width, height, backgroundColor: '#15171C' }}>
      <Image source={{ uri }} resizeMode="cover" blurRadius={40} style={{ width, height }} />
      <View style={{ position: 'absolute', left: 0, top: 0, width, height, backgroundColor: 'rgba(0,0,0,0.5)' }} />
    </View>
  );
}

export const DEFAULT_PHOTO: Place = { x: 0.5, y: 0.5, scale: 1, rotation: 0 };

// Готовый кадр: фото (со сдвигом), рисунок и объекты. Нужен просмотру; редактор рисует то же самое, но с жестами
export function OverlayCanvas({ photoUri, photoSize, overlay, width, height }: { photoUri: string | null; photoSize?: { width: number; height: number } | null; overlay: StoryOverlay | null; width: number; height: number }) {
  const photo = overlay?.photo ?? DEFAULT_PHOTO;
  const items = overlay?.items ?? [];
  const strokes = items.filter((item): item is StrokeItem => item.type === 'stroke');
  return (
    <View style={{ width, height, overflow: 'hidden' }}>
      {photoUri ? <PhotoBackdrop uri={photoUri} width={width} height={height} /> : null}
      {photoUri ? (
        <Placed place={photo} width={width} height={height}>
          {/* Главное фото вписано по ширине кадра; сдвиг, масштаб и поворот — как задал автор */}
          <Image source={{ uri: photoUri }} resizeMode="stretch" style={{ width, height: photoSize ? (width * photoSize.height) / photoSize.width : height }} />
        </Placed>
      ) : null}
      <StrokesLayer strokes={strokes} width={width} height={height} />
      {items.map((item) =>
        item.type === 'stroke' ? null : (
          <Placed key={item.id} place={item} width={width} height={height}>
            <OverlayItemBody item={item} width={width} />
          </Placed>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 0, top: 0, alignItems: 'center', justifyContent: 'center' },
  textBox: { ...rounded('sm'), alignItems: 'center' },
  gifTile: { ...rounded('md'), backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', gap: 2 },
  pill: { backgroundColor: 'rgba(255,255,255,0.92)', ...rounded('sm'), paddingHorizontal: 10, paddingVertical: 5, maxWidth: 280 },
  pillText: { color: '#111111', fontWeight: '700' },
});
