import type { StoryOverlay, StoryTextBg, StoryVisibility } from '@app/shared';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../../i18n';
import { uploadMedia } from '../../lib/api';
import { checkPhoto, readPhoto } from '../../lib/photo';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { BackIcon } from '../../ui/icons';
import { showToast } from '../../ui/toastStore';
import { darkColors, radius, type } from '../../ui/theme';
import { createStory } from './api';
import { StoryCamera } from './StoryCamera';
import { StoryEditor } from './StoryEditor';
import { useStoryVisibility } from './storyVisibility';

const D = darkColors;

type Step = { kind: 'camera' } | { kind: 'edit'; uri: string } | { kind: 'video'; uri: string; seconds: number };

// «Новая история»: сразу камера на весь экран → после съёмки или выбора фото редактор (текст, рисунок, GIF, музыка, отметка) → «Опубликовать».
// Текстовая история делается прямо в камере (режим ТЕКСТ). Видео пока записывается, но публиковать его нельзя
export function StoryFlow() {
  const router = useRouter();
  const fail = useFail();
  const { token } = useSignedIn();
  const [step, setStep] = useState<Step>({ kind: 'camera' });
  const [publishing, setPublishing] = useState(false);
  // Уже загруженное фото: при повторной попытке после ошибки заново не отправляем
  const uploaded = useRef<{ uri: string; mediaId: string } | null>(null);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const done = () => router.navigate('/');

  const [visibility] = useStoryVisibility();
  const publishPhoto = async (uri: string, overlay: StoryOverlay | null, chosen: StoryVisibility) => {
    if (publishing) return;
    setPublishing(true);
    try {
      if (uploaded.current?.uri !== uri) {
        const blob = await readPhoto(uri);
        const issue = checkPhoto(blob);
        if (issue) {
          showToast(issue);
          return;
        }
        uploaded.current = { uri, mediaId: (await uploadMedia(token, 'story', blob)).mediaId };
      }
      // Фото-слои из галереи: загружаем каждое как обычное фото истории и подставляем mediaId; адрес на телефоне в overlay не уходит
      let ready = overlay;
      if (overlay) {
        const items = [];
        for (const item of overlay.items) {
          if (item.type !== 'image') {
            items.push(item);
            continue;
          }
          const layer = await readPhoto((item as { uri?: string }).uri ?? '');
          const issue = checkPhoto(layer);
          if (issue) {
            showToast(issue);
            return;
          }
          const { uri: _uri, ...rest } = item as typeof item & { uri?: string };
          items.push({ ...rest, mediaId: (await uploadMedia(token, 'story', layer)).mediaId });
        }
        ready = { ...overlay, items };
      }
      await createStory(token, { mediaId: uploaded.current.mediaId, caption: '', visibility: chosen, ...(ready ? { overlay: ready } : {}) });
      done();
    } catch (caught) {
      const message = await fail(caught);
      if (message) showToast(message);
    } finally {
      setPublishing(false);
    }
  };

  const publishText = async (text: string, textBg: StoryTextBg) => {
    if (publishing) return;
    setPublishing(true);
    try {
      await createStory(token, { type: 'text', text, textBg, visibility });
      done();
    } catch (caught) {
      const message = await fail(caught);
      if (message) showToast(message);
    } finally {
      setPublishing(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {step.kind === 'camera' ? (
        <StoryCamera
          onClose={close}
          onPhoto={(uri) => setStep({ kind: 'edit', uri })}
          onPickPhoto={(uri) => setStep({ kind: 'edit', uri })}
          onVideo={(uri, seconds) => setStep({ kind: 'video', uri, seconds })}
          onPublishText={(text, bg) => void publishText(text, bg)}
          publishing={publishing}
        />
      ) : null}
      {step.kind === 'edit' ? <StoryEditor uri={step.uri} publishing={publishing} onBack={() => setStep({ kind: 'camera' })} onPublish={(result) => void publishPhoto(step.uri, result.overlay, result.visibility)} /> : null}
      {step.kind === 'video' ? <VideoNotice seconds={step.seconds} onBack={() => setStep({ kind: 'camera' })} /> : null}
    </View>
  );
}

// Видео записано, но сервер видео-истории пока не принимает: честно говорим об этом
function VideoNotice({ seconds, onBack }: { seconds: number; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, styles.notice]}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('stories.flow.backToCamera')} hitSlop={8} onPress={onBack} style={[styles.back, { top: insets.top + 8 }]}>
        <BackIcon color={D.textPrimary} size={22} />
      </Pressable>
      <Text style={[type.title, styles.center, { color: D.textPrimary }]}>{t('stories.flow.videoRecorded', { seconds })}</Text>
      <Text style={[type.subhead, styles.center, { color: D.textSecondary }]}>{t('stories.flow.videoLater')}</Text>
      <Pressable accessibilityRole="button" onPress={onBack} style={({ pressed }) => [styles.button, { borderColor: D.textPrimary, opacity: pressed ? 0.7 : 1 }]}>
        <Text style={[type.headline, { color: D.textPrimary }]}>{t('stories.flow.backToCamera')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: D.background },
  notice: { alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 32 },
  center: { textAlign: 'center' },
  back: { position: 'absolute', left: 12, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  button: { marginTop: 12, minHeight: 48, paddingHorizontal: 22, borderRadius: radius.field - 2, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
