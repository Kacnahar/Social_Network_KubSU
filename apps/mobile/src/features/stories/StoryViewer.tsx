import { can, type CreateStoryReplyRequest, type Story, type StoryGroup } from '@app/shared';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../../i18n';
import { mediaUrl } from '../../lib/api';
import { formatPostTime } from '../../lib/relativeTime';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { Avatar } from '../../ui/Avatar';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { noOutline } from '../../ui/components';
import { LikeButton } from '../../ui/ActionButtons';
import { CloseIcon, HeartIcon, SendIcon, ShareIcon, TrashIcon } from '../../ui/icons';
import { showToast } from '../../ui/toastStore';
import { darkColors, radius, type, useReduceMotion } from '../../ui/theme';
import type { Gif } from '../gif/gifs';
import { GifSheet } from '../gif/GifPicker';
import { deleteStory, getStoryViewers, markStoryViewed, replyToStory, setStoryLike } from './api';
import { CHROME_ICON, ChromeButton, EdgeScrim, chromeText } from './StoryChrome';
import { EyeIcon } from './StoryIcons';
import { VisibilityIcon, visibilityLabel } from './storyVisibility';
import { OverlayCanvas } from './StoryOverlayView';
import { STORY_BG_COLORS, storyTextColor } from './storyBackgrounds';

// Просмотр фото всегда на тёмном фоне и в обеих темах: берём цвета тёмной темы
const VIEWER_BG = darkColors.background;
const VIEWER_TEXT = darkColors.text;
// Приглушённый текст, подложки и дорожки полосок — тоже из тёмной палитры
const VIEWER_MUTED = darkColors.muted;
const VIEWER_TRACK = darkColors.border;
const VIEWER_SCRIM = darkColors.scrim;
const VIEWER_PANEL = darkColors.surface;
const VIEWER_DANGER = darkColors.danger;

const STORY_MS = 5000;
const HOLD_MS = 300;

type ViewerItem = { id: string; name: string; avatarUrl: string | null; at: string; liked: boolean };
type Viewers = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; items: ViewerItem[] };

export function StoryViewer({ group, onClose }: { group: StoryGroup; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const fail = useFail();
  const { token, account } = useSignedIn();
  // Гость только смотрит: лайка у него нет
  const canLike = can(account.role, 'react');
  const [stories, setStories] = useState<Story[]>(group.stories);
  const [index, setIndex] = useState(() => {
    const first = group.stories.findIndex((story) => !story.viewedByMe);
    return first === -1 ? 0 : first;
  });
  const [held, setHeld] = useState(false);
  const [showViewers, setShowViewers] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [viewers, setViewers] = useState<Viewers>({ status: 'loading' });
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const [replyText, setReplyText] = useState('');
  const [typing, setTyping] = useState(false);
  const [gifOpen, setGifOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [now] = useState(() => new Date());
  const progress = useRef(new Animated.Value(0)).current;
  const progressValue = useRef(0);
  const pressedAt = useRef(0);
  const viewed = useRef(new Set<string>());

  const story = stories[index];
  const paused = held || showViewers || confirming || typing || gifOpen;

  const go = useCallback(
    (to: number) => {
      progress.setValue(0);
      progressValue.current = 0;
      setShowViewers(false);
      setConfirming(false);
      setDeleteError(null);
      if (to < 0) return;
      if (to >= stories.length) onClose();
      else setIndex(to);
    },
    [progress, stories.length, onClose],
  );
  // Автопереход вызывает самую свежую версию, чтобы таймер не перезапускался на каждый рендер
  const goRef = useRef(go);
  goRef.current = go;

  useEffect(() => {
    const id = progress.addListener(({ value }) => {
      progressValue.current = value;
    });
    return () => progress.removeListener(id);
  }, [progress]);

  const storyId = story?.storyId;
  useEffect(() => {
    if (reduceMotion || paused || !storyId) return;
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: (1 - progressValue.current) * STORY_MS,
      easing: Easing.linear,
      useNativeDriver: false,
    });
    animation.start(({ finished }) => {
      if (finished) goRef.current(index + 1);
    });
    return () => animation.stop();
  }, [progress, reduceMotion, paused, storyId, index]);

  // Свой просмотр не отмечаем, у остальных — один раз за открытие; ошибки не важны
  useEffect(() => {
    if (!storyId || group.isMine || viewed.current.has(storyId)) return;
    viewed.current.add(storyId);
    void markStoryViewed(token, storyId).catch(() => undefined);
  }, [storyId, group.isMine, token]);

  useEffect(() => {
    if (!showViewers || !storyId) return;
    let alive = true;
    setViewers({ status: 'loading' });
    getStoryViewers(token, storyId)
      .then((response) => {
        if (alive)
          setViewers({
            status: 'ready',
            items: response.viewers.map((entry) => ({ id: entry.viewer.profileId, name: entry.viewer.displayName, avatarUrl: entry.viewer.avatarUrl, at: entry.viewedAt, liked: entry.liked })),
          });
      })
      .catch(async (caught: unknown) => {
        const message = await fail(caught);
        if (alive && message) setViewers({ status: 'error', message });
      });
    return () => {
      alive = false;
    };
  }, [showViewers, storyId, token, fail]);

  // Стрелки и Escape — только в браузере, где есть клавиатура
  useEffect(() => {
    if (typeof globalThis.addEventListener !== 'function' || typeof globalThis.document === 'undefined') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') goRef.current(index + 1);
      else if (event.key === 'ArrowLeft') goRef.current(Math.max(0, index - 1));
      else if (event.key === 'Escape') onClose();
    };
    globalThis.addEventListener('keydown', onKey);
    return () => globalThis.removeEventListener('keydown', onKey);
  }, [index, onClose]);

  const remove = async () => {
    if (!story) return;
    setDeleteError(null);
    try {
      await deleteStory(token, story.storyId);
      const rest = stories.filter((item) => item.storyId !== story.storyId);
      if (rest.length === 0) {
        onClose();
        return;
      }
      progress.setValue(0);
      progressValue.current = 0;
      setConfirming(false);
      setShowViewers(false);
      setStories(rest);
      setIndex(Math.min(index, rest.length - 1));
    } catch (caught) {
      setDeleteError(await fail(caught));
    }
  };

  const tap = (direction: 1 | -1) => {
    // Долгое удержание — это пауза, а не переход
    if (Date.now() - pressedAt.current > HOLD_MS) return;
    goRef.current(direction === 1 ? index + 1 : Math.max(0, index - 1));
  };
  const zoneProps = (direction: 1 | -1) => ({
    onPressIn: () => {
      pressedAt.current = Date.now();
      setHeld(true);
    },
    onPressOut: () => setHeld(false),
    onPress: () => tap(direction),
  });

  // Лайк: сердце меняется сразу; сервер не принял — возвращаем как было и показываем причину
  const toggleLike = async () => {
    if (!story) return;
    const storyId = story.storyId;
    const liked = !story.likedByMe;
    const apply = (value: boolean) => setStories((list) => list.map((item) => (item.storyId === storyId ? { ...item, likedByMe: value } : item)));
    apply(liked);
    try {
      apply((await setStoryLike(token, storyId, liked)).liked);
    } catch (caught) {
      apply(!liked);
      const message = await fail(caught);
      if (message) showToast(message);
    }
  };

  const sendReply = async (reply: CreateStoryReplyRequest) => {
    if (!story || sending) return;
    setSending(true);
    try {
      await replyToStory(token, story.storyId, reply);
      setReplyText('');
      setTyping(false);
      showToast(t('stories.viewer.replySent'));
    } catch (caught) {
      const message = await fail(caught);
      if (message) showToast(message);
    } finally {
      setSending(false);
    }
  };
  const pickGif = (gif: Gif) => {
    setGifOpen(false);
    // Ответ уходит в личную переписку с автором — GIF в том же виде, что в сообщениях
    void sendReply({ gif: { id: gif.id, title: gif.title.slice(0, 140), url: gif.url, previewUrl: gif.previewUrl, width: gif.width, height: gif.height } });
  };
  const share = async () => {
    try {
      await Share.share({ message: t('stories.viewer.shareMessage', { name: group.author.displayName }) });
    } catch {
      // Закрыли меню «Поделиться» — ничего не делаем
    }
  };

  if (!story) return null;
  const uri = story.photo ? mediaUrl(story.photo.url) : null;
  const isText = story.mediaType === 'text' && story.textBg !== null;
  // Кадр истории вписываем над нижней панелью с тем же отношением сторон, что у экрана, где её делали
  const aspect = story.overlay?.aspect ?? (story.photo ? story.photo.width / story.photo.height : 9 / 16);
  const frameW = stage.w === 0 ? 0 : Math.min(stage.w, stage.h * aspect);
  const frameH = frameW / aspect;

  return (
    // На iPhone клавиатура поднимает нижнюю панель, а сцена с картинкой сжимается над ней
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="light" />

      {/* Сцена: всё над нижней панелью. Картинка заканчивается там, где начинается панель, и не залезает под неё */}
      <View style={styles.stage} onLayout={(event) => setStage({ w: event.nativeEvent.layout.width, h: event.nativeEvent.layout.height })}>
        {isText && story.textBg ? (
          // Текстовая история: слова на цветном фоне по центру
          <View style={[StyleSheet.absoluteFill, styles.textStory, { backgroundColor: STORY_BG_COLORS[story.textBg] }]}>
            <Text style={[type.largeTitle, styles.textStoryText, { color: storyTextColor(story.textBg) }]}>{story.caption}</Text>
          </View>
        ) : frameW > 0 ? (
          <View style={[styles.frame, { width: frameW, height: frameH }]} accessibilityLabel={story.caption || t('stories.viewer.story')}>
            <OverlayCanvas photoUri={uri} photoSize={story.photo} overlay={story.overlay} width={frameW} height={frameH} />
          </View>
        ) : null}

        <View style={styles.zones}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('stories.viewer.prev')} style={styles.left} {...zoneProps(-1)} />
          <Pressable accessibilityRole="button" accessibilityLabel={t('stories.viewer.next')} style={styles.right} {...zoneProps(1)} />
        </View>

        <EdgeScrim edge="top" height={130} />
        <View pointerEvents="box-none" style={[styles.top, { paddingTop: insets.top + 8 }]}>
          <View style={styles.bars} pointerEvents="none">
            {stories.map((item, i) => (
              <View key={item.storyId} style={[styles.track, { backgroundColor: 'rgba(255,255,255,0.35)' }]}>
                {i < index || (i === index && reduceMotion) ? (
                  <View style={[styles.fill, { width: '100%', backgroundColor: VIEWER_TEXT }]} />
                ) : i === index ? (
                  <Animated.View style={[styles.fill, { backgroundColor: VIEWER_TEXT, width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
                ) : null}
              </View>
            ))}
          </View>
          <View style={styles.author}>
            <Avatar avatarUrl={group.author.avatarUrl} name={group.author.displayName} size={32} />
            <View style={styles.authorText}>
              <Text numberOfLines={1} style={[type.headline, chromeText]}>
                {group.author.displayName}
              </Text>
              <Text numberOfLines={1} style={[type.footnote, chromeText, { opacity: 0.85 }]}>
                {formatPostTime(new Date(story.createdAt), now)}
              </Text>
            </View>
            <ChromeButton label={t('common.close')} onPress={onClose}>
              <CloseIcon color={CHROME_ICON} size={18} />
            </ChromeButton>
          </View>
        </View>

        {story.caption && !isText ? (
          <View pointerEvents="none" style={[styles.caption, { backgroundColor: VIEWER_SCRIM }]}>
            <Text style={[type.body, { color: VIEWER_TEXT }]}>{story.caption}</Text>
          </View>
        ) : null}

        {/* Список просмотров (у автора): аватарки, время и сердечко у тех, кто поставил лайк */}
        {group.isMine && showViewers ? (
          <View style={[styles.viewersSheet, { backgroundColor: VIEWER_PANEL }]}>
            <ScrollView contentContainerStyle={styles.viewersContent}>
              {viewers.status === 'loading' ? <Text style={[type.subhead, { color: VIEWER_MUTED }]}>{t('stories.viewer.loading')}</Text> : null}
              {viewers.status === 'error' ? <Text accessibilityRole="alert" style={[type.subhead, { color: VIEWER_DANGER }]}>{viewers.message}</Text> : null}
              {viewers.status === 'ready' && viewers.items.length === 0 ? <Text style={[type.subhead, { color: VIEWER_MUTED }]}>{t('stories.viewer.noViews')}</Text> : null}
              {viewers.status === 'ready'
                ? viewers.items.map((item) => (
                    <View key={item.id} style={styles.viewer}>
                      <Avatar avatarUrl={item.avatarUrl} name={item.name} size={36} />
                      <View style={styles.viewerText}>
                        <Text numberOfLines={1} style={[type.body, { color: VIEWER_TEXT }]}>
                          {item.name}
                        </Text>
                      </View>
                      {item.liked ? (
                        <View accessible accessibilityLabel={t('stories.viewer.liked')}>
                          <HeartIcon color={VIEWER_DANGER} filled size={18} />
                        </View>
                      ) : null}
                      <Text style={[type.footnote, { color: VIEWER_MUTED }]}>{formatPostTime(new Date(item.at), now)}</Text>
                    </View>
                  ))
                : null}
            </ScrollView>
          </View>
        ) : null}
      </View>

      {/* Нижняя панель */}
      <View style={[styles.panel, { paddingBottom: Platform.OS === 'ios' && typing ? 8 : insets.bottom + 8 }]}>
        {deleteError ? <Text accessibilityRole="alert" style={[type.subhead, { color: VIEWER_DANGER }]}>{deleteError}</Text> : null}
        {group.isMine ? (
          <View style={styles.panelRow}>
            <Pressable accessibilityRole="button" accessibilityLabel={t('stories.viewer.views', { views: story.viewCount ?? 0 })} onPress={() => setShowViewers((open) => !open)} style={({ pressed }) => [styles.views, { opacity: pressed ? 0.6 : 1 }]}>
              <EyeIcon color={VIEWER_TEXT} />
              <Text style={[type.headline, { color: VIEWER_TEXT }]}>{story.viewCount ?? 0}</Text>
              {/* Кто видит эту историю: маленькая серая иконка */}
              <View accessible accessibilityLabel={t('stories.visibility.whoSees', { who: visibilityLabel(story.visibility) })} style={styles.visIcon}>
                <VisibilityIcon id={story.visibility} color={VIEWER_MUTED} size={16} />
              </View>
            </Pressable>
            {story.canDelete ? (
              <Pressable accessibilityRole="button" accessibilityLabel={t('stories.viewer.delete')} hitSlop={8} onPress={() => { setShowViewers(false); setConfirming(true); }} style={({ pressed }) => [styles.iconButton, { opacity: pressed ? 0.6 : 1 }]}>
                <TrashIcon color={VIEWER_TEXT} />
              </Pressable>
            ) : null}
          </View>
        ) : (
          <View style={styles.panelRow}>
            <View style={styles.inputBox}>
              <TextInput
                accessibilityLabel={t('stories.viewer.replyLabel')}
                value={replyText}
                onChangeText={setReplyText}
                onFocus={() => setTyping(true)}
                onBlur={() => setTyping(false)}
                onSubmitEditing={() => replyText.trim() && void sendReply({ text: replyText.trim() })}
                placeholder={t('stories.viewer.replyPlaceholder')}
                placeholderTextColor={VIEWER_MUTED}
                selectionColor={VIEWER_TEXT}
                maxLength={300}
                returnKeyType="send"
                style={[type.body, styles.input, noOutline, { color: VIEWER_TEXT }]}
              />
              {replyText.trim() !== '' ? (
                <Pressable accessibilityRole="button" accessibilityLabel={t('stories.viewer.sendReply')} disabled={sending} hitSlop={8} onPress={() => void sendReply({ text: replyText.trim() })} style={styles.sendInside}>
                  <SendIcon color={VIEWER_TEXT} />
                </Pressable>
              ) : null}
            </View>
            {canLike ? (
              <View style={styles.iconButton}>
                <LikeButton liked={story.likedByMe} onPress={() => void toggleLike()} size={24} idleColor={VIEWER_TEXT} label={story.likedByMe ? t('stories.viewer.unlike') : t('stories.viewer.like')} />
              </View>
            ) : null}
            <Pressable accessibilityRole="button" accessibilityLabel={t('stories.viewer.replyGif')} hitSlop={6} onPress={() => setGifOpen(true)} style={({ pressed }) => [styles.iconButton, { opacity: pressed ? 0.6 : 1 }]}>
              <Text style={[type.subhead, { color: VIEWER_TEXT, fontWeight: '900', letterSpacing: 0.3 }]}>GIF</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t('common.share')} hitSlop={6} onPress={() => void share()} style={({ pressed }) => [styles.iconButton, { opacity: pressed ? 0.6 : 1 }]}>
              <ShareIcon color={VIEWER_TEXT} />
            </Pressable>
          </View>
        )}
      </View>

      <ConfirmDialog visible={confirming} title={t('stories.viewer.deleteTitle')} message={t('stories.viewer.deleteMessage')} confirmTitle={t('common.delete')} danger onConfirm={() => void remove()} onCancel={() => setConfirming(false)} />
      <GifSheet visible={gifOpen} title={t('stories.viewer.replyGif')} onClose={() => setGifOpen(false)} onPick={pickGif} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  textStory: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, borderRadius: 12, borderCurve: 'continuous' },
  textStoryText: { textAlign: 'center' },
  root: { flex: 1, backgroundColor: VIEWER_BG },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: 8 },
  frame: { overflow: 'hidden', backgroundColor: VIEWER_BG, borderRadius: 12, borderCurve: 'continuous' },
  zones: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, flexDirection: 'row' },
  left: { flex: 1 },
  right: { flex: 1 },
  top: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 12, gap: 10 },
  bars: { flexDirection: 'row', gap: 4 },
  track: { flex: 1, height: 3, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 3 },
  author: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  authorText: { flex: 1 },
  caption: { position: 'absolute', left: 12, right: 12, bottom: 12, borderRadius: 14, borderCurve: 'continuous', paddingHorizontal: 14, paddingVertical: 10 },
  viewersSheet: { position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '60%', borderTopLeftRadius: 14, borderTopRightRadius: 14 },
  viewersContent: { gap: 12, padding: 16 },
  viewer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  viewerText: { flex: 1, minWidth: 0 },
  panel: { paddingHorizontal: 12, paddingTop: 8, gap: 6 },
  panelRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
  views: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
  visIcon: { marginLeft: 4 },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  inputBox: { flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', borderRadius: 10, borderCurve: 'continuous', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', paddingHorizontal: 12 },
  input: { flex: 1, minHeight: 44, paddingVertical: 8 },
  sendInside: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
});
