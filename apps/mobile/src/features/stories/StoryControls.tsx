import { useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { t } from '../../i18n';
import { type } from '../../ui/theme';
import { CHROME_DIM, CHROME_ICON } from './StoryChrome';
import { INK_PALETTE, hexToHsv, hsvToHex } from './storyOverlay';

// Общие органы управления редактора: вертикальный и горизонтальный ползунки, ряд из 12 цветов, кнопка и окно «палитра» (спектр)

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// Вертикальный ползунок (толщина линии, размер текста): вверху — больше
export function VerticalSlider({ value, onChange, height = 200, label }: { value: number; onChange: (value: number) => void; height?: number; label: string }) {
  const track = useRef({ y: 0, h: height });
  const set = (y: number) => onChange(clamp01(1 - y / track.current.h));
  const gesture = Gesture.Pan()
    .minDistance(0)
    .onBegin((event) => runOnJS(set)(event.y))
    .onUpdate((event) => runOnJS(set)(event.y));
  return (
    <GestureDetector gesture={gesture}>
      <View accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ now: Math.round(value * 100), min: 0, max: 100 }} onLayout={(event) => (track.current.h = event.nativeEvent.layout.height)} style={[styles.vTrack, { height }]}>
        <View style={[styles.vLine, { backgroundColor: 'rgba(255,255,255,0.45)' }]} />
        <View style={[styles.thumb, { top: (1 - value) * (height - 24) }]} />
      </View>
    </GestureDetector>
  );
}

// Горизонтальный ползунок с полоской цветов (для палитры)
export function HueSlider({ value, onChange, colors, label }: { value: number; onChange: (value: number) => void; colors: readonly string[]; label: string }) {
  const track = useRef({ w: 240 });
  const set = (x: number) => onChange(clamp01(x / track.current.w));
  const gesture = Gesture.Pan()
    .minDistance(0)
    .onBegin((event) => runOnJS(set)(event.x))
    .onUpdate((event) => runOnJS(set)(event.x));
  return (
    <GestureDetector gesture={gesture}>
      <View accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ now: Math.round(value * 100), min: 0, max: 100 }} onLayout={(event) => (track.current.w = event.nativeEvent.layout.width)} style={styles.hTrack}>
        <View style={styles.strip}>
          {colors.map((color, index) => (
            <View key={index} style={{ flex: 1, backgroundColor: color }} />
          ))}
        </View>
        <View pointerEvents="none" style={[styles.hThumb, { left: `${value * 100}%` }]} />
      </View>
    </GestureDetector>
  );
}

// Кружок «палитра»: разноцветные доли
export function PaletteGlyph({ size = 28 }: { size?: number }) {
  const slices = ['#FF3B30', '#FFCC00', '#34C759', '#32ADE6', '#AF52DE', '#FF2D92'];
  const r = 12;
  const c = 14;
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      {slices.map((color, i) => {
        const a0 = (i / 6) * 2 * Math.PI - Math.PI / 2;
        const a1 = ((i + 1) / 6) * 2 * Math.PI - Math.PI / 2;
        const d = `M${c} ${c} L${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)} Z`;
        return <Path key={color} d={d} fill={color} />;
      })}
    </Svg>
  );
}

// Окно полного выбора цвета: тон, насыщенность, яркость
export function PaletteModal({ visible, color, onPick, onClose }: { visible: boolean; color: string; onPick: (color: string) => void; onClose: () => void }) {
  const start = hexToHsv(color);
  const [h, setH] = useState(start.h / 360);
  const [s, setS] = useState(start.s);
  const [v, setV] = useState(start.v);
  const current = hsvToHex(h * 360, s, v);
  const hues = Array.from({ length: 36 }, (_, i) => hsvToHex(i * 10, 1, 1));
  const sats = Array.from({ length: 16 }, (_, i) => hsvToHex(h * 360, i / 15, v));
  const vals = Array.from({ length: 16 }, (_, i) => hsvToHex(h * 360, s, i / 15));
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBack}>
        <Pressable accessibilityLabel={t('stories.controls.closePalette')} style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.preview}>
            <View style={[styles.swatch, { backgroundColor: current }]} />
            <Text style={[type.headline, { color: CHROME_ICON }]}>{current}</Text>
          </View>
          <Text style={[type.footnote, styles.sliderLabel]}>{t('stories.controls.hue')}</Text>
          <HueSlider label={t('stories.controls.hue')} value={h} onChange={setH} colors={hues} />
          <Text style={[type.footnote, styles.sliderLabel]}>{t('stories.controls.saturation')}</Text>
          <HueSlider label={t('stories.controls.saturation')} value={s} onChange={setS} colors={sats} />
          <Text style={[type.footnote, styles.sliderLabel]}>{t('stories.controls.brightness')}</Text>
          <HueSlider label={t('stories.controls.brightness')} value={v} onChange={setV} colors={vals} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('stories.controls.pickColor')}
            onPress={() => {
              onPick(current);
              onClose();
            }}
            style={({ pressed }) => [styles.pickButton, { opacity: pressed ? 0.8 : 1 }]}
          >
            <Text style={[type.headline, { color: '#111111' }]}>{t('common.done')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// Ряд из 12 цветов и кнопка палитры
export function ColorRow({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const [open, setOpen] = useState(false);
  const custom = !(INK_PALETTE as readonly string[]).includes(value.toUpperCase());
  return (
    <View style={styles.colorRow}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {INK_PALETTE.map((color) => {
          const selected = value.toUpperCase() === color;
          return <Pressable key={color} accessibilityRole="radio" accessibilityState={{ selected }} accessibilityLabel={t('stories.controls.color', { color })} hitSlop={4} onPress={() => onChange(color)} style={[styles.chip, { backgroundColor: color, borderColor: CHROME_ICON, borderWidth: selected ? 3 : 1.5 }]} />;
        })}
      </ScrollView>
      <Pressable accessibilityRole="button" accessibilityLabel={t('stories.controls.anyColor')} hitSlop={6} onPress={() => setOpen(true)} style={[styles.paletteButton, custom && { borderColor: CHROME_ICON, borderWidth: 2 }]}>
        <PaletteGlyph />
      </Pressable>
      <PaletteModal visible={open} color={value} onPick={onChange} onClose={() => setOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  vTrack: { width: 44, alignItems: 'center', justifyContent: 'center' },
  vLine: { width: 4, height: '100%', borderRadius: 2 },
  thumb: { position: 'absolute', width: 24, height: 24, borderRadius: 12, backgroundColor: CHROME_ICON, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 3 },
  hTrack: { height: 36, justifyContent: 'center' },
  strip: { flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden' },
  hThumb: { position: 'absolute', width: 24, height: 24, marginLeft: -12, borderRadius: 12, backgroundColor: CHROME_ICON, borderWidth: 2, borderColor: 'rgba(0,0,0,0.35)' },
  modalBack: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#1C1F26', borderTopLeftRadius: 14, borderTopRightRadius: 14, padding: 20, gap: 6, paddingBottom: 32 },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  swatch: { width: 44, height: 44, borderRadius: 10, borderWidth: 2, borderColor: CHROME_ICON },
  sliderLabel: { color: 'rgba(255,255,255,0.7)', marginTop: 6 },
  pickButton: { marginTop: 14, minHeight: 48, borderRadius: 10, backgroundColor: CHROME_ICON, alignItems: 'center', justifyContent: 'center' },
  colorRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 },
  chips: { gap: 10, alignItems: 'center', paddingRight: 6 },
  chip: { width: 30, height: 30, borderRadius: 15 },
  paletteButton: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: CHROME_DIM },
});
