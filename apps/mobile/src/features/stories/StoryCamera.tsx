import type { StoryTextBg } from '@app/shared';
import { CameraView, useCameraPermissions, useMicrophonePermissions, type CameraType, type FlashMode } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library/legacy';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, KeyboardAvoidingView, Linking, PanResponder, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../../i18n';
import { noOutline } from '../../ui/components';
import { CloseIcon, GalleryIcon } from '../../ui/icons';
import { showToast } from '../../ui/toastStore';
import { darkColors, radius, type } from '../../ui/theme';
import { CHROME_ICON, ChromeButton, EdgeScrim, chromeText } from './StoryChrome';
import { FlashIcon, FlipCameraIcon } from './StoryIcons';
import { STORY_BG_COLORS, nextStoryBg, storyTextColor } from './storyBackgrounds';

// Камера историй на весь экран. Всегда тёмная: фон и значки не зависят от темы телефона.
const D = darkColors;
const MODES = ['text', 'photo', 'video'] as const;
type Mode = (typeof MODES)[number];
const MODE_LABEL: Record<Mode, string> = {
  get text() { return t('stories.camera.modeText'); },
  get photo() { return t('stories.camera.modePhoto'); },
  get video() { return t('stories.camera.modeVideo'); },
};
export const VIDEO_MAX_SECONDS = 15;
const BUTTON = 78;
const RING = 6;
const FLASHES: FlashMode[] = ['off', 'on', 'auto'];
const native = Platform.OS !== 'web';

type Props = {
  onClose: () => void;
  onPhoto: (uri: string) => void;
  onVideo: (uri: string, seconds: number) => void;
  onPickPhoto: (uri: string) => void;
  // Текстовая история публикуется прямо отсюда
  onPublishText: (text: string, bg: StoryTextBg) => void;
  publishing: boolean;
};

export function StoryCamera({ onClose, onPhoto, onVideo, onPickPhoto, onPublishText, publishing }: Props) {
  const insets = useSafeAreaInsets();
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [micPermission, requestMic] = useMicrophonePermissions();
  const [mode, setMode] = useState<Mode>('photo');
  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState<FlashMode>('off');
  const [recording, setRecording] = useState(false);
  // На время записи камере нужен режим «видео» (в режиме «фото» запись не начнётся)
  const [forceVideo, setForceVideo] = useState(false);
  const [thumb, setThumb] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [bg, setBg] = useState<StoryTextBg>('ink');
  const startedAt = useRef(0);
  const holdRecording = useRef(false);
  const lastTap = useRef(0);
  const progress = useRef(new Animated.Value(0)).current;

  // Миниатюра последнего фото из галереи (на сайте и без доступа — просто значок)
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const granted = (await MediaLibrary.getPermissionsAsync()).granted || (await MediaLibrary.requestPermissionsAsync()).granted;
        if (!granted) return;
        const { assets } = await MediaLibrary.getAssetsAsync({ first: 1, mediaType: 'photo', sortBy: [[MediaLibrary.SortBy.creationTime, false]] });
        if (active && assets[0]) setThumb(assets[0].uri);
      } catch {
        // Не получилось — остаётся значок
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const cameraMode = mode === 'text' ? null : permission?.granted ? mode : null;

  const shoot = async () => {
    try {
      const picture = await camera.current?.takePictureAsync({ quality: 0.85 });
      if (picture) onPhoto(picture.uri);
    } catch {
      showToast(t('stories.camera.photoFailed'));
    }
  };

  const startVideo = async () => {
    if (recording) return;
    try {
      if (!micPermission?.granted) await requestMic();
      setForceVideo(true);
      setRecording(true);
      progress.setValue(0);
      Animated.timing(progress, { toValue: 1, duration: VIDEO_MAX_SECONDS * 1000, easing: Easing.linear, useNativeDriver: false }).start();
      // Камере нужно мгновение, чтобы переключиться в режим «видео»
      await new Promise((resolve) => setTimeout(resolve, 250));
      startedAt.current = Date.now();
      const result = await camera.current?.recordAsync({ maxDuration: VIDEO_MAX_SECONDS });
      progress.stopAnimation();
      if (result?.uri) onVideo(result.uri, Math.min(VIDEO_MAX_SECONDS, Math.max(1, Math.round((Date.now() - startedAt.current) / 1000))));
    } catch {
      showToast(t('stories.camera.videoFailed'));
    } finally {
      setRecording(false);
      setForceVideo(false);
      holdRecording.current = false;
      progress.setValue(0);
    }
  };

  const stopVideo = () => {
    if (recording) camera.current?.stopRecording();
  };

  // Кнопка съёмки: в «ФОТО» тап — снимок, удержание — видео; в «ВИДЕО» тап начинает и останавливает запись
  const onCapturePress = () => {
    if (holdRecording.current) return;
    if (mode === 'video') return void (recording ? stopVideo() : startVideo());
    void shoot();
  };
  const onCaptureLongPress = () => {
    if (mode !== 'photo') return;
    holdRecording.current = true;
    void startVideo();
  };
  const onCaptureRelease = () => {
    if (holdRecording.current) stopVideo();
  };

  // Двойной тап по экрану — переворот камеры
  const onScreenTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) setFacing((current) => (current === 'back' ? 'front' : 'back'));
    lastTap.current = now;
  };

  // Режимы переключаются свайпом по нижней части и нажатием на подпись
  const go = (delta: number) => setMode((current) => MODES[Math.max(0, Math.min(MODES.length - 1, MODES.indexOf(current) + delta))] as Mode);
  const swipe = useRef(go);
  swipe.current = go;
  const modePan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_event, g) => Math.abs(g.dx) > 14 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderRelease: (_event, g) => {
        if (g.dx < -40) swipe.current(1);
        else if (g.dx > 40) swipe.current(-1);
      },
    }),
  ).current;

  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: false, allowsEditing: false, quality: 0.9 });
      const asset = result.canceled ? undefined : result.assets[0];
      if (asset) onPickPhoto(asset.uri);
    } catch {
      showToast(t('stories.camera.galleryFailed'));
    }
  };

  const circumference = 2 * Math.PI * (BUTTON / 2 - 2);
  const ringOffset = progress.interpolate({ inputRange: [0, 1], outputRange: [circumference, 0] });

  const textMode = mode === 'text';
  const permissionDenied = !textMode && permission !== null && !permission.granted;

  return (
    <View style={[styles.root, { backgroundColor: textMode ? STORY_BG_COLORS[bg] : D.background }]}>
      {cameraMode ? (
        <CameraView ref={camera} style={StyleSheet.absoluteFill} facing={facing} flash={flash} mode={forceVideo || mode === 'video' ? 'video' : 'picture'} />
      ) : null}

      {/* Двойной тап по экрану переворачивает камеру */}
      {cameraMode ? <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={onScreenTap} /> : null}

      {permissionDenied ? (
        <View style={styles.permission}>
          <Text style={[type.title, styles.center, { color: D.textPrimary }]}>{t('stories.camera.permissionTitle')}</Text>
          <Text style={[type.subhead, styles.center, { color: D.textSecondary }]}>{t('stories.camera.permissionText')}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => (permission?.canAskAgain ? void requestPermission() : void Linking.openSettings().catch(() => undefined))}
            style={({ pressed }) => [styles.permissionButton, { borderColor: D.textPrimary, opacity: pressed ? 0.7 : 1 }]}
          >
            <Text style={[type.headline, { color: D.textPrimary }]}>{permission?.canAskAgain ? t('stories.camera.allow') : t('stories.camera.openSettings')}</Text>
          </Pressable>
        </View>
      ) : null}

      {textMode ? (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.textArea}>
          <TextInput
            accessibilityLabel={t('stories.camera.textLabel')}
            value={text}
            onChangeText={setText}
            placeholder={t('stories.camera.textPlaceholder')}
            placeholderTextColor={storyTextColor(bg) + '88'}
            selectionColor={storyTextColor(bg)}
            maxLength={300}
            multiline
            autoCapitalize="sentences"
            style={[type.largeTitle, styles.textInput, noOutline, { color: storyTextColor(bg) }]}
          />
        </KeyboardAvoidingView>
      ) : null}

      {/* Затемнение сверху и снизу и кнопки на тёмных подложках: видны на любом фоне, даже на белом */}
      <EdgeScrim edge="top" height={150} />
      <EdgeScrim edge="bottom" height={230} />

      {/* Верх: закрыть слева, вспышка и переворот справа */}
      <View pointerEvents="box-none" style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <ChromeButton label={t('common.close')} onPress={onClose}>
          <CloseIcon color={CHROME_ICON} size={18} />
        </ChromeButton>
        {!textMode ? (
          <View style={styles.topRight}>
            <ChromeButton label={t('stories.camera.flash', { state: flash === 'off' ? t('stories.camera.flashOff') : flash === 'on' ? t('stories.camera.flashOn') : t('stories.camera.flashAuto') })} onPress={() => setFlash((current) => FLASHES[(FLASHES.indexOf(current) + 1) % FLASHES.length] as FlashMode)}>
              <FlashIcon color={CHROME_ICON} mode={flash === 'on' ? 'on' : flash === 'auto' ? 'auto' : 'off'} />
            </ChromeButton>
            <ChromeButton label={t('stories.camera.flip')} onPress={() => setFacing((current) => (current === 'back' ? 'front' : 'back'))}>
              <FlipCameraIcon color={CHROME_ICON} />
            </ChromeButton>
          </View>
        ) : null}
      </View>

      {/* Низ: переключатель режимов, а под ним миниатюра галереи, кнопка съёмки */}
      <View {...modePan.panHandlers} style={[styles.bottom, { paddingBottom: insets.bottom + 18 }]}>
        <View style={styles.modes}>
          {MODES.map((item) => {
            const selected = item === mode;
            const color = CHROME_ICON;
            return (
              <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected }} hitSlop={8} onPress={() => setMode(item)} style={styles.modeButton}>
                <Text style={[type.footnote, chromeText, { fontWeight: selected ? '800' : '600', opacity: selected ? 1 : 0.8, letterSpacing: 0.6 }]}>{MODE_LABEL[item]}</Text>
                <View style={[styles.underline, { backgroundColor: selected ? color : 'transparent', shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 2, shadowOffset: { width: 0, height: 1 } }]} />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.controls}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('stories.camera.openGallery')} onPress={() => void pickFromGallery()} style={({ pressed }) => [styles.gallery, { borderColor: CHROME_ICON, backgroundColor: 'rgba(0,0,0,0.35)', opacity: pressed ? 0.7 : 1 }]}>
            {thumb ? <Image source={{ uri: thumb }} style={styles.thumb} /> : <GalleryIcon color={CHROME_ICON} />}
          </Pressable>

          {textMode ? (
            <Pressable accessibilityRole="button" accessibilityLabel={t('stories.camera.changeBg')} onPress={() => setBg((current) => nextStoryBg(current))} style={[styles.bgDot, { borderColor: CHROME_ICON, backgroundColor: 'rgba(0,0,0,0.35)' }]}>
              <View style={[styles.bgDotInner, { backgroundColor: STORY_BG_COLORS[nextStoryBg(bg)] }]} />
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={mode === 'video' ? (recording ? t('stories.camera.stopRecording') : t('stories.camera.recordVideo')) : t('stories.camera.takePhoto')}
              disabled={permissionDenied || permission === null}
              delayLongPress={350}
              onPress={onCapturePress}
              onLongPress={onCaptureLongPress}
              onPressOut={onCaptureRelease}
              style={[styles.capture, { opacity: permissionDenied ? 0.35 : 1 }]}
            >
              <Svg width={BUTTON} height={BUTTON} style={StyleSheet.absoluteFill}>
                <Circle cx={BUTTON / 2} cy={BUTTON / 2} r={BUTTON / 2 - 2} stroke={D.textPrimary} strokeWidth={4} fill="none" opacity={recording ? 0.3 : 1} />
                {recording ? <AnimatedCircle cx={BUTTON / 2} cy={BUTTON / 2} r={BUTTON / 2 - 2} stroke={D.textPrimary} strokeWidth={RING - 1} fill="none" strokeDasharray={`${circumference} ${circumference}`} strokeDashoffset={ringOffset} rotation={-90} originX={BUTTON / 2} originY={BUTTON / 2} /> : null}
              </Svg>
              <View style={[styles.captureInner, mode === 'video' && styles.captureVideo, recording && styles.captureRecording, { backgroundColor: D.textPrimary }]} />
            </Pressable>
          )}

          {textMode ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('common.publish')}
              disabled={text.trim() === '' || publishing}
              onPress={() => onPublishText(text.trim(), bg)}
              style={({ pressed }) => [styles.publish, { backgroundColor: CHROME_ICON, borderColor: CHROME_ICON, opacity: text.trim() === '' || publishing ? 0.5 : pressed ? 0.85 : 1 }]}
            >
              <Text style={[type.subhead, styles.publishText, { color: '#111111' }]}>{publishing ? t('stories.camera.publishing') : t('common.publish')}</Text>
            </Pressable>
          ) : (
            <View style={styles.sideSpace} />
          )}
        </View>
      </View>
    </View>
  );
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
void native;

const styles = StyleSheet.create({
  root: { flex: 1 },
  permission: { ...fill(), alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 32 },
  center: { textAlign: 'center' },
  permissionButton: { marginTop: 12, minHeight: 48, paddingHorizontal: 22, borderRadius: radius.field - 2, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  textArea: { ...fill(), alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  textInput: { width: '100%', textAlign: 'center', maxHeight: 360 },
  top: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12 },
  topRight: { flexDirection: 'row', gap: 4 },
    bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, gap: 16 },
  modes: { flexDirection: 'row', justifyContent: 'center', gap: 26 },
  modeButton: { minHeight: 32, alignItems: 'center', justifyContent: 'center', gap: 4 },
  underline: { height: 2, width: '100%', borderRadius: 1 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 28 },
  gallery: { width: 48, height: 48, borderRadius: 8, borderWidth: 1.5, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  thumb: { width: '100%', height: '100%' },
  capture: { width: BUTTON, height: BUTTON, alignItems: 'center', justifyContent: 'center' },
  captureInner: { width: BUTTON - 20, height: BUTTON - 20, borderRadius: (BUTTON - 20) / 2 },
  captureVideo: { width: BUTTON - 34, height: BUTTON - 34, borderRadius: (BUTTON - 34) / 2 },
  captureRecording: { width: 30, height: 30, borderRadius: 8 },
  sideSpace: { width: 48, height: 48 },
  bgDot: { width: BUTTON - 20, height: BUTTON - 20, borderRadius: (BUTTON - 20) / 2, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  bgDotInner: { width: BUTTON - 34, height: BUTTON - 34, borderRadius: (BUTTON - 34) / 2 },
  publish: { minHeight: 44, paddingHorizontal: 14, borderRadius: radius.control + 1, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', maxWidth: 140 },
  publishText: { fontWeight: '700' },
});

function fill() {
  return { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 } as const;
}
