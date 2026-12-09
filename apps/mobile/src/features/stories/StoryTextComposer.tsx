import { STORY_TEXT_FONTS } from '@app/shared';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions, type KeyboardEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../../i18n';
import { noOutline } from '../../ui/components';
import { type, rounded, bar } from '../../ui/theme';
import { CHROME_ICON, ChromeButton, chromeText } from './StoryChrome';
import { ColorRow, VerticalSlider } from './StoryControls';
import { FONT_STYLE, type OverlayObject, type StoryFont } from './StoryOverlayView';
import { scaledFont, sliderToValue, textBackground, valueToSlider } from './storyOverlay';

type TextItem = Extract<OverlayObject, { type: 'text' }>;
type Draft = Pick<TextItem, 'text' | 'color' | 'font' | 'align' | 'bg' | 'size'>;

const ALIGNS = ['left', 'center', 'right'] as const;
const BGS = ['none', 'fill', 'soft'] as const;
const ALIGN_LABEL = {
  get left() { return t('stories.textComposer.alignLeft'); },
  get center() { return t('stories.textComposer.alignCenter'); },
  get right() { return t('stories.textComposer.alignRight'); },
};
const BG_LABEL = {
  get none() { return t('stories.textComposer.bgNone'); },
  get fill() { return t('stories.textComposer.bgFill'); },
  get soft() { return t('stories.textComposer.bgSoft'); },
};

// Ввод текста на весь экран: затемнение, текст по центру, шрифты сверху, размер слева, цвета внизу. После «Готово» текст станет объектом с жестами
// Оверлей лежит поверх холста и сам холст не трогает: клавиатура здесь не сдвигает и не сжимает экран, а только поднимает нижнюю панель цветов.
// Высоту клавиатуры берём из событий Keyboard и анимируем одним числом.
export function StoryTextComposer({ initial, onDone, onCancel }: { initial?: Draft; onDone: (draft: Draft & { y: number }) => void; onCancel: () => void }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [text, setText] = useState(initial?.text ?? '');
  const [color, setColor] = useState(initial?.color ?? '#FFFFFF');
  const [font, setFont] = useState<StoryFont>(initial?.font ?? 'bold');
  const [align, setAlign] = useState<TextItem['align']>(initial?.align ?? 'center');
  const [bg, setBg] = useState<TextItem['bg']>(initial?.bg ?? 'none');
  const [size, setSize] = useState(initial?.size ?? 36);
  const background = textBackground(color, bg);
  const [area, setArea] = useState({ height: 1 });
  const middle = useRef({ y: 0, h: 0 });
  const lift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', (event: KeyboardEvent) => {
      Animated.timing(lift, { toValue: event.endCoordinates.height, duration: Platform.OS === 'ios' ? event.duration || 250 : 180, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    });
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', (event: KeyboardEvent) => {
      Animated.timing(lift, { toValue: 0, duration: Platform.OS === 'ios' ? event.duration || 250 : 180, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, [lift]);

  // Где по высоте лежит середина поля ввода — сюда же встанет текст после «Готово», без прыжка
  const finish = () => onDone({ text: text.trim(), color, font, align, bg, size, y: Math.max(0.1, Math.min(0.9, (middle.current.y + middle.current.h / 2) / area.height)) });

  return (
    <View style={styles.root} onLayout={(event) => setArea({ height: event.nativeEvent.layout.height })}>
      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <ChromeButton label={t('common.cancel')} onPress={onCancel}>
          <Text style={[type.title, chromeText]}>✕</Text>
        </ChromeButton>
        <View style={styles.topTools}>
          <ChromeButton label={ALIGN_LABEL[align]} onPress={() => setAlign(ALIGNS[(ALIGNS.indexOf(align) + 1) % ALIGNS.length]!)}>
            <AlignGlyph align={align} />
          </ChromeButton>
          <ChromeButton label={BG_LABEL[bg]} active={bg !== 'none'} onPress={() => setBg(BGS[(BGS.indexOf(bg) + 1) % BGS.length]!)}>
            <Text style={[type.headline, chromeText, { fontWeight: '900' }]}>A</Text>
          </ChromeButton>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.done')} disabled={text.trim() === ''} onPress={finish} style={[styles.done, { opacity: text.trim() === '' ? 0.4 : 1 }]}>
          <Text style={[type.headline, { color: '#111111' }]}>{t('common.done')}</Text>
        </Pressable>
      </View>

      <View style={styles.fontsRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.fonts}>
          {STORY_TEXT_FONTS.map((id) => (
            <Pressable key={id} accessibilityRole="radio" accessibilityState={{ selected: font === id }} accessibilityLabel={t('stories.textComposer.font', { id })} onPress={() => setFont(id)} style={[styles.fontChip, font === id && styles.fontChipOn]}>
              <Text style={[FONT_STYLE[id], { color: font === id ? '#111111' : CHROME_ICON, fontSize: 18 }]}>Aa</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <Animated.View style={styles.middle} onLayout={(event) => (middle.current = { y: event.nativeEvent.layout.y, h: event.nativeEvent.layout.height })}>
        <View style={styles.sizeSlider}>
          <VerticalSlider label={t('stories.textComposer.size')} value={valueToSlider(size, 16, 96)} onChange={(v) => setSize(Math.round(sliderToValue(v, 16, 96)))} height={220} />
        </View>
        <View style={[styles.inputBox, { backgroundColor: background }]}>
          <TextInput
            accessibilityLabel={t('stories.textComposer.textLabel')}
            autoFocus
            value={text}
            onChangeText={setText}
            placeholder={t('stories.textComposer.placeholder')}
            placeholderTextColor="rgba(255,255,255,0.5)"
            selectionColor={CHROME_ICON}
            maxLength={120}
            multiline
            style={[FONT_STYLE[font], styles.input, noOutline, { color, fontSize: scaledFont(size, width), textAlign: align }]}
          />
        </View>
      </Animated.View>

      <Animated.View style={{ paddingBottom: Animated.add(lift, insets.bottom + 12) }}>
        <ColorRow value={color} onChange={setColor} />
      </Animated.View>
    </View>
  );
}

// Значок выравнивания: три строки
function AlignGlyph({ align }: { align: TextItem['align'] }) {
  const line = (w: number) => <View style={{ width: w, height: 2.5, ...bar(2.5), backgroundColor: CHROME_ICON, alignSelf: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center' }} />;
  return <View style={{ width: 20, gap: 4 }}>{[20, 12, 17].map((w, i) => <View key={i}>{line(w)}</View>)}</View>;
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.72)' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 },
  topTools: { flexDirection: 'row', gap: 10 },
  done: { minHeight: 44, paddingHorizontal: 18, ...rounded('lg'), backgroundColor: CHROME_ICON, alignItems: 'center', justifyContent: 'center' },
  fontsRow: { paddingVertical: 10 },
  fonts: { gap: 10, paddingHorizontal: 16, alignItems: 'center' },
  fontChip: { minWidth: 52, height: 40, paddingHorizontal: 12, ...rounded('md'), borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.5)', alignItems: 'center', justifyContent: 'center' },
  fontChipOn: { backgroundColor: CHROME_ICON, borderColor: CHROME_ICON },
  middle: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  sizeSlider: { width: 52, alignItems: 'center' },
  inputBox: { flex: 1, ...rounded('md'), paddingHorizontal: 10, paddingVertical: 6, marginRight: 52 },
  input: { minHeight: 60, maxHeight: 360 },
});
