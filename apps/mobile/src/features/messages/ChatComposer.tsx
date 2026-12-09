import { MESSAGE_ATTACHMENTS_MAX, MESSAGE_FILE_MAX_BYTES, MESSAGE_FILE_TYPES, MESSAGE_TEXT_MAX } from '@app/shared';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { breakWords } from '../../ui/breakWords';
import { noOutline } from '../../ui/components';
import { CameraIcon, CloseIcon, GalleryIcon, PencilIcon, SendIcon } from '../../ui/icons';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { type, useColors } from '../../ui/theme';
import { showToast } from '../../ui/toastStore';
import { GifPreview, GifSheet } from '../gif/GifPicker';
import type { Gif } from '../gif/gifs';
import { DraftStrip } from '../forum/AttachmentParts';
import { attachmentId, type Attachment } from '../forum/attachments';
import { PaperclipIcon } from '../forum/ForumIcons';
import { previewOf, type ChatMessage } from './thread';
import { MicIcon } from './MessageIcons';
import { t } from '../../i18n';

const MIN_H = 36;
const MAX_H = 128; // примерно пять строк
// Кнопки 36 px: зону нажатия добираем до 44 только по высоте, чтобы соседние не перекрывались
const SLOP = { top: 4, bottom: 4, left: 0, right: 0 };

// Вложение черновика: фото или файл на устройстве (mime нужен серверу для проверки типа)
export type DraftAttachment = Attachment & { mime: string };
export type Draft = { text: string; attachments: DraftAttachment[]; gif: Gif | null };

type Props = {
  replyTo: ChatMessage | null;
  editing: ChatMessage | null;
  peerName: string;
  onCancelReply: () => void;
  onCancelEdit: () => void;
  onSend: (draft: Draft) => void;
  onSaveEdit: (text: string) => void;
  onTyping: () => void;
  // Открыт или закрыт выбор GIF — чтобы собеседник видел «выбирает GIF…»
  onGifPicking?: (open: boolean) => void;
  // Плашка над полем (например, «По объявлению»): уходит вместе с первым сообщением
  context?: ReactNode;
};

const extensionMime: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  zip: 'application/zip',
  txt: 'text/plain',
};
const guessMime = (name: string, mime: string | null | undefined) => mime || extensionMime[name.split('.').pop()?.toLowerCase() ?? ''] || '';

// Строка ввода одним блоком: скрепка (фото, камера, файл), поле (растёт до ~5 строк), GIF; справа микрофон, а когда есть что отправить — «Отправить».
// В режиме правки сверху плашка «Редактирование», «Отправить» сохраняет текст
export function ChatComposer({ replyTo, editing, peerName, onCancelReply, onCancelEdit, onSend, onSaveEdit, onTyping, onGifPicking, context = null }: Props) {
  const colors = useColors();
  const [draft, setDraft] = useState('');
  const [height, setHeight] = useState(MIN_H);
  const [attachments, setAttachments] = useState<DraftAttachment[]>([]);
  const [gif, setGif] = useState<Gif | null>(null);
  const [gifOpen, setGifOpen] = useState(false);
  useEffect(() => {
    onGifPicking?.(gifOpen);
  }, [gifOpen, onGifPicking]);
  const anchor = useAnchor();
  const [menuAt, setMenuAt] = useState<Rect | null>(null);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const savedDraft = useRef('');

  // Правка: в поле текст сообщения; после отмены возвращается прежний черновик
  useEffect(() => {
    if (editing) {
      savedDraft.current = draft;
      setDraft(editing.text ?? '');
      input.current?.focus();
    } else setDraft(savedDraft.current);
  }, [editing?.messageId]);

  useEffect(() => {
    if (replyTo) input.current?.focus();
  }, [replyTo]);

  const hasText = draft.trim() !== '';
  const canSend = editing ? hasText && draft.trim() !== (editing.text ?? '') : hasText || attachments.length > 0 || gif !== null;

  const change = (text: string) => {
    setDraft(text);
    if (!editing && text.trim() !== '') onTyping();
  };

  const room = MESSAGE_ATTACHMENTS_MAX - attachments.length;
  const add = (items: DraftAttachment[]) => {
    if (items.length > room) showToast(t('messages.composer.limit', { max: MESSAGE_ATTACHMENTS_MAX }));
    if (room > 0) setAttachments((current) => [...current, ...items.slice(0, room)]);
  };

  const pickPhotos = async (camera: boolean) => {
    if (room <= 0) return showToast(t('messages.composer.limit', { max: MESSAGE_ATTACHMENTS_MAX }));
    try {
      const result = camera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.85 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: room, quality: 0.85 });
      if (result.canceled) return;
      add(result.assets.map((asset) => ({ id: attachmentId(), kind: 'image', uri: asset.uri, name: asset.fileName ?? '', size: asset.fileSize ?? 0, mime: asset.mimeType ?? 'image/jpeg' })));
    } catch {
      showToast(t('messages.composer.photoFail'));
    }
  };

  const pickFiles = async () => {
    if (room <= 0) return showToast(t('messages.composer.limit', { max: MESSAGE_ATTACHMENTS_MAX }));
    try {
      const result = await DocumentPicker.getDocumentAsync({ multiple: true, copyToCacheDirectory: true });
      if (result.canceled) return;
      const picked: DraftAttachment[] = [];
      for (const asset of result.assets) {
        const mime = guessMime(asset.name, asset.mimeType);
        if (!(MESSAGE_FILE_TYPES as readonly string[]).includes(mime)) {
          showToast(t('errors.messages.fileType'));
          continue;
        }
        if ((asset.size ?? 0) > MESSAGE_FILE_MAX_BYTES) {
          showToast(t('errors.messages.fileTooLarge', { mb: MESSAGE_FILE_MAX_BYTES / (1024 * 1024) }));
          continue;
        }
        picked.push({ id: attachmentId(), kind: 'file', uri: asset.uri, name: asset.name, size: asset.size ?? 0, mime });
      }
      add(picked);
    } catch {
      showToast(t('messages.composer.fileFail'));
    }
  };

  const send = () => {
    if (!canSend) return;
    if (editing) {
      onSaveEdit(draft.trim());
      savedDraft.current = '';
    } else {
      onSend({ text: draft.trim(), attachments, gif });
      setAttachments([]);
      setGif(null);
    }
    setDraft('');
    setHeight(MIN_H);
  };

  const closeMenu = () => setMenuAt(null);

  return (
    <View style={[styles.composer, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
      {!editing ? context : null}
      {editing ? (
        <View style={styles.quote}>
          <View style={[styles.quoteBar, { backgroundColor: colors.primary }]} />
          <View style={styles.quoteText}>
            <Text numberOfLines={1} style={[type.footnote, { color: colors.text, fontWeight: '700' }]}>
              {t('messages.composer.editing')}
            </Text>
            <Text numberOfLines={1} style={[type.footnote, { color: colors.muted }]}>
              {editing.text}
            </Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={t('messages.composer.cancelEdit')} hitSlop={16} onPress={onCancelEdit} style={styles.quoteClose}>
            <CloseIcon color={colors.muted} size={12} />
          </Pressable>
        </View>
      ) : replyTo ? (
        <View style={styles.quote}>
          <View style={[styles.quoteBar, { backgroundColor: colors.primary }]} />
          <View style={styles.quoteText}>
            <Text numberOfLines={1} style={[type.footnote, { color: colors.text, fontWeight: '700' }]}>
              {t('messages.composer.replyTo', { name: replyTo.mine ? t('messages.composer.replyToSelf') : peerName })}
            </Text>
            <Text numberOfLines={1} style={[type.footnote, { color: colors.muted }]}>
              {previewOf(replyTo)}
            </Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={t('messages.composer.cancelReply')} hitSlop={16} onPress={onCancelReply} style={styles.quoteClose}>
            <CloseIcon color={colors.muted} size={12} />
          </Pressable>
        </View>
      ) : null}
      {!editing ? <DraftStrip items={attachments} onRemove={(id) => setAttachments((current) => current.filter((item) => item.id !== id))} /> : null}
      {!editing && gif ? (
        <View style={styles.gif}>
          <GifPreview gif={gif} width={120} />
          <Pressable accessibilityRole="button" accessibilityLabel={t('messages.composer.removeGif')} hitSlop={12} onPress={() => setGif(null)} style={[styles.gifClose, { backgroundColor: colors.card }]}>
            <CloseIcon color={colors.text} size={10} />
          </Pressable>
        </View>
      ) : null}
      <View style={[styles.box, { backgroundColor: colors.fill }]}>
        {editing ? (
          <View style={styles.side}>
            <PencilIcon color={colors.muted} size={18} />
          </View>
        ) : (
          <View ref={anchor.ref} collapsable={false}>
            <Pressable accessibilityRole="button" accessibilityLabel={t('messages.composer.attach')} hitSlop={SLOP} onPress={() => anchor.measure(setMenuAt)} style={({ pressed }) => [styles.side, { opacity: pressed ? 0.5 : 1 }]}>
              <PaperclipIcon color={colors.muted} />
            </Pressable>
          </View>
        )}
        {/* Высоту поля считает невидимая копия текста: растёт до ~5 строк, дальше текст прокручивается внутри */}
        <View style={[styles.inputWrap, { height: draft === '' ? MIN_H : Math.max(MIN_H, Math.min(MAX_H, height + 12)) }]}>
          <TextInput
            ref={input}
            accessibilityLabel={t('messages.composer.message')}
            value={draft}
            onChangeText={change}
            placeholder={t('messages.composer.message')}
            placeholderTextColor={colors.muted}
            selectionColor={colors.accent}
            maxLength={MESSAGE_TEXT_MAX}
            multiline
            scrollEnabled={height + 12 > MAX_H}
            style={[type.body, styles.input, noOutline, breakWords, { color: colors.text }]}
          />
          <Text pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no" onLayout={(event) => setHeight(Math.ceil(event.nativeEvent.layout.height))} style={[type.body, breakWords, styles.mirror]}>
            {`${draft}​`}
          </Text>
        </View>
        {!editing ? (
          <Pressable accessibilityRole="button" accessibilityLabel="GIF" hitSlop={SLOP} onPress={() => setGifOpen(true)} style={({ pressed }) => [styles.side, { opacity: gif ? 0.4 : pressed ? 0.5 : 1 }]}>
            <Text style={[type.footnote, { color: colors.muted, fontWeight: '900', letterSpacing: 0.3 }]}>GIF</Text>
          </Pressable>
        ) : null}
        {canSend || editing ? (
          <Pressable accessibilityRole="button" accessibilityLabel={editing ? t('common.save') : t('common.send')} hitSlop={SLOP} disabled={!canSend} onPress={send} style={({ pressed }) => [styles.send, { backgroundColor: colors.primary, opacity: !canSend ? 0.4 : pressed ? 0.8 : 1 }]}>
            <SendIcon color={colors.onPrimary} />
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel={t('messages.composer.voice')} hitSlop={SLOP} onPress={() => showToast(t('messages.composer.voiceSoon'))} style={({ pressed }) => [styles.send, { opacity: pressed ? 0.5 : 1 }]}>
            <MicIcon color={colors.muted} />
          </Pressable>
        )}
      </View>

      <Popover visible={menuAt !== null} anchor={menuAt} onClose={closeMenu}>
        <PopoverItem compact first title={t('messages.composer.photo')} icon={<GalleryIcon color={colors.text} />} onPress={() => { closeMenu(); void pickPhotos(false); }} />
        <PopoverItem compact title={t('messages.composer.camera')} icon={<CameraIcon color={colors.text} />} onPress={() => { closeMenu(); void pickPhotos(true); }} />
        <PopoverItem compact title={t('messages.composer.file')} icon={<PaperclipIcon color={colors.text} size={20} />} onPress={() => { closeMenu(); void pickFiles(); }} />
      </Popover>
      <GifSheet
        visible={gifOpen}
        onClose={() => setGifOpen(false)}
        onPick={(picked) => {
          setGif(picked);
          setGifOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  composer: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 12, paddingTop: 8, paddingBottom: 8, gap: 6 },
  box: { flexDirection: 'row', alignItems: 'flex-end', borderRadius: 12, borderCurve: 'continuous', paddingHorizontal: 6, paddingVertical: 4, gap: 2 },
  side: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  inputWrap: { flex: 1, minWidth: 0, overflow: 'hidden' },
  input: { flex: 1, paddingHorizontal: 4, paddingTop: 6, paddingBottom: 6, textAlignVertical: 'top' },
  mirror: { position: 'absolute', left: 0, right: 0, top: 0, opacity: 0, paddingHorizontal: 4 },
  send: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  quote: { flexDirection: 'row', alignItems: 'stretch', gap: 10, paddingHorizontal: 4, minHeight: 40 },
  quoteBar: { width: 3, borderRadius: 2 },
  quoteText: { flex: 1, minWidth: 0, justifyContent: 'center' },
  quoteClose: { width: 28, alignItems: 'center', justifyContent: 'center' },
  gif: { alignSelf: 'flex-start', paddingTop: 4, paddingRight: 6 },
  gifClose: { position: 'absolute', right: 0, top: 0, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
