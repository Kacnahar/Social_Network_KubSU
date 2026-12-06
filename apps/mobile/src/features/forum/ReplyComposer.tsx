import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { t } from '../../i18n';
import { breakWords } from '../../ui/breakWords';
import { noOutline } from '../../ui/components';
import { CameraIcon, CloseIcon, GalleryIcon, SendIcon } from '../../ui/icons';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { showToast } from '../../ui/toastStore';
import { type, useColors, useReduceMotion } from '../../ui/theme';
import { DraftStrip } from './AttachmentParts';
import { ATTACHMENTS_MAX, FILE_TYPES, fileAttachment, fileProblem, imageAttachment, roomLeft, type Attachment } from './attachments';
import { replyPreview } from './chat';
import { PaperclipIcon } from './ForumIcons';
import { REPLY_TEXT_MAX, type Reply } from './forum';

const INPUT_PAD = 4.5;
const INPUT_MIN = 23 + INPUT_PAD * 2;
const INPUT_MAX = 23 * 5 + INPUT_PAD * 2;

// Поле ответа, закреплённое внизу: скрепка (фото, файл), поле (растёт до 5 строк), «Отправить»;
// над полем — полоска вложений и, при ответе, цитата сообщения с крестиком
export function ReplyComposer({
  replyTo,
  onCancelReply,
  focusKey,
  onSend,
}: {
  replyTo: Reply | null;
  onCancelReply: () => void;
  focusKey: number;
  onSend: (text: string, attachments: Attachment[]) => void;
}) {
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const clip = useAnchor();
  const [draft, setDraft] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [menuAt, setMenuAt] = useState<Rect | null>(null);
  const [textH, setTextH] = useState(INPUT_MIN);
  const inputH = useRef(new Animated.Value(INPUT_MIN)).current;
  const placed = useRef(false);
  const targetH = Math.max(INPUT_MIN, Math.min(textH, INPUT_MAX));
  const canSend = draft.trim() !== '' || attachments.length > 0;

  useEffect(() => {
    if (!placed.current || reduceMotion) {
      placed.current = true;
      inputH.setValue(targetH);
      return;
    }
    Animated.timing(inputH, { toValue: targetH, duration: 150, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [targetH, inputH, reduceMotion]);

  useEffect(() => {
    if (focusKey > 0) input.current?.focus();
  }, [focusKey]);

  // Добавляет вложения, но не больше ATTACHMENTS_MAX (4)
  const add = (items: Attachment[]) => {
    const room = roomLeft(attachments);
    if (items.length > room) showToast(t('catalog.forum.composer.limit', { max: ATTACHMENTS_MAX }));
    if (room > 0) setAttachments((current) => [...current, ...items.slice(0, room)]);
  };

  const pickPhotos = async (camera: boolean) => {
    if (roomLeft(attachments) === 0) return showToast(t('catalog.forum.composer.limit', { max: ATTACHMENTS_MAX }));
    try {
      const result = camera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.85 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: roomLeft(attachments), quality: 0.85 });
      if (result.canceled) return;
      // Видео сервер не принимает (из видео не стереть место съёмки) — только фото
      add(result.assets.filter((asset) => asset.type !== 'video').map((asset) => imageAttachment(asset)));
    } catch {
      showToast(t('catalog.forum.composer.photoFail'));
    }
  };

  const pickFiles = async () => {
    if (roomLeft(attachments) === 0) return showToast(t('catalog.forum.composer.limit', { max: ATTACHMENTS_MAX }));
    try {
      const result = await DocumentPicker.getDocumentAsync({ multiple: true, copyToCacheDirectory: true, type: [...FILE_TYPES] });
      if (result.canceled) return;
      // PDF, Word, Excel, PowerPoint, ZIP, текст — до 10 МБ; остальное сразу объясняем, а не после отправки
      const files = result.assets.map((asset) => fileAttachment({ uri: asset.uri, name: asset.name, size: asset.size, mimeType: asset.mimeType }));
      const problem = files.map(fileProblem).find((item) => item !== null);
      if (problem) showToast(problem);
      add(files.filter((item) => fileProblem(item) === null));
    } catch {
      showToast(t('catalog.forum.composer.fileFail'));
    }
  };

  const send = () => {
    if (!canSend) return;
    onSend(draft.trim(), attachments);
    setDraft('');
    setAttachments([]);
    setTextH(INPUT_MIN);
  };

  const closeMenu = () => setMenuAt(null);

  return (
    <View style={[styles.composer, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
      {replyTo ? (
        <View style={styles.quote}>
          <View style={[styles.quoteBar, { backgroundColor: colors.primary }]} />
          <View style={styles.quoteText}>
            <Text numberOfLines={1} style={[type.footnote, styles.quoteName, { color: colors.textPrimary }]}>
              {t('catalog.forum.composer.replyTo', { name: replyTo.author })}
            </Text>
            <Text numberOfLines={1} style={[type.footnote, { color: colors.textSecondary }]}>
              {replyPreview(replyTo)}
            </Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={t('catalog.forum.composer.cancelReply')} hitSlop={16} onPress={onCancelReply} style={styles.quoteClose}>
            <CloseIcon color={colors.textSecondary} size={12} />
          </Pressable>
        </View>
      ) : null}
      <View style={[styles.box, { backgroundColor: colors.fill }]}>
        <DraftStrip items={attachments} onRemove={(id) => setAttachments((current) => current.filter((item) => item.id !== id))} />
        <View style={styles.row}>
          <View ref={clip.ref} collapsable={false}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('catalog.forum.composer.attach')}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              onPress={() => clip.measure(setMenuAt)}
              style={({ pressed }) => [styles.clip, { opacity: pressed ? 0.5 : 1 }]}
            >
              <PaperclipIcon color={colors.textSecondary} />
            </Pressable>
          </View>
          <Animated.View style={[styles.inputWrap, { height: inputH }]}>
            <TextInput
              ref={input}
              accessibilityLabel={t('catalog.forum.composer.write')}
              value={draft}
              onChangeText={setDraft}
              placeholder={t('catalog.forum.composer.placeholder')}
              placeholderTextColor={colors.muted}
              selectionColor={colors.accent}
              maxLength={REPLY_TEXT_MAX}
              autoCapitalize="sentences"
              autoCorrect
              multiline
              scrollEnabled={textH > INPUT_MAX}
              style={[type.body, styles.input, noOutline, breakWords, { color: colors.text }]}
            />
            <Text pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no" onLayout={(event) => setTextH(Math.ceil(event.nativeEvent.layout.height))} style={[type.body, breakWords, styles.mirror]}>
              {`${draft}​`}
            </Text>
          </Animated.View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.send')}
            accessibilityState={{ disabled: !canSend }}
            disabled={!canSend}
            onPress={send}
            style={({ pressed }) => [styles.send, { backgroundColor: colors.primary, opacity: !canSend ? 0.4 : pressed ? 0.8 : 1 }]}
          >
            <SendIcon color={colors.onPrimary} />
          </Pressable>
        </View>
      </View>
      <Popover visible={menuAt !== null} anchor={menuAt} onClose={closeMenu}>
        <PopoverItem
          compact
          first
          title={t('catalog.forum.composer.photo')}
          icon={<GalleryIcon color={colors.textPrimary} />}
          onPress={() => {
            closeMenu();
            void pickPhotos(false);
          }}
        />
        <PopoverItem
          compact
          title={t('catalog.forum.composer.camera')}
          icon={<CameraIcon color={colors.textPrimary} />}
          onPress={() => {
            closeMenu();
            void pickPhotos(true);
          }}
        />
        <PopoverItem
          compact
          title={t('catalog.forum.composer.file')}
          icon={<PaperclipIcon color={colors.textPrimary} size={20} />}
          onPress={() => {
            closeMenu();
            void pickFiles();
          }}
        />
      </Popover>
    </View>
  );
}

const styles = StyleSheet.create({
  composer: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8, paddingBottom: 8, gap: 6 },
  box: { borderRadius: 12, borderCurve: 'continuous', paddingHorizontal: 8, paddingVertical: 4, gap: 4 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  inputWrap: { flex: 1, minWidth: 0, overflow: 'hidden' },
  input: { flex: 1, paddingHorizontal: 6, paddingTop: INPUT_PAD, paddingBottom: INPUT_PAD, textAlignVertical: 'top' },
  mirror: { position: 'absolute', left: 0, right: 0, top: 0, opacity: 0, paddingHorizontal: 6, paddingTop: INPUT_PAD, paddingBottom: INPUT_PAD },
  clip: { width: 36, height: 32, alignItems: 'center', justifyContent: 'center' },
  send: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  quote: { flexDirection: 'row', alignItems: 'stretch', gap: 10, paddingHorizontal: 4, minHeight: 40 },
  quoteBar: { width: 3, borderRadius: 2 },
  quoteText: { flex: 1, minWidth: 0, justifyContent: 'center' },
  quoteName: { fontWeight: '700' },
  quoteClose: { width: 28, alignItems: 'center', justifyContent: 'center' },
});
