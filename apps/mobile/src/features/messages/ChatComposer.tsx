import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { breakWords } from '../../ui/breakWords';
import { noOutline } from '../../ui/components';
import { CloseIcon, SendIcon } from '../../ui/icons';
import { type, useColors } from '../../ui/theme';
import { showToast } from '../../ui/toastStore';
import { ME, PEOPLE, type Message } from '../../mocks/messages';
import { PaperclipIcon } from '../forum/ForumIcons';
import { previewOf } from './thread';
import { MicIcon } from './MessageIcons';
import { t } from '../../i18n';

const MIN_H = 36;
const MAX_H = 128; // примерно пять строк
// Кнопки 36 px: зону нажатия добираем до 44 только по высоте, чтобы соседние не перекрывались
const SLOP = { top: 4, bottom: 4, left: 0, right: 0 };

type Props = { replyTo: Message | null; onCancelReply: () => void; onSend: (text: string) => void };

// Строка ввода одним блоком: скрепка, поле (растёт до ~5 строк), GIF; справа микрофон, а когда есть текст — «Отправить»
export function ChatComposer({ replyTo, onCancelReply, onSend }: Props) {
  const colors = useColors();
  const [draft, setDraft] = useState('');
  const [height, setHeight] = useState(MIN_H);
  const hasText = draft.trim() !== '';

  const send = () => {
    if (!hasText) return;
    onSend(draft.trim());
    setDraft('');
    setHeight(MIN_H);
  };

  return (
    <View style={[styles.composer, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
      {replyTo ? (
        <View style={styles.quote}>
          <View style={[styles.quoteBar, { backgroundColor: colors.primary }]} />
          <View style={styles.quoteText}>
            <Text numberOfLines={1} style={[type.footnote, { color: colors.textPrimary, fontWeight: '700' }]}>
              {t('messages.composer.replyTo', { name: replyTo.from === ME ? t('messages.composer.replyToSelf') : (PEOPLE[replyTo.from]?.name ?? '') })}
            </Text>
            <Text numberOfLines={1} style={[type.footnote, { color: colors.textSecondary }]}>
              {previewOf(replyTo)}
            </Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={t('messages.composer.cancelReply')} hitSlop={16} onPress={onCancelReply} style={styles.quoteClose}>
            <CloseIcon color={colors.textSecondary} size={12} />
          </Pressable>
        </View>
      ) : null}
      <View style={[styles.box, { backgroundColor: colors.fill }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('messages.composer.attach')} hitSlop={SLOP} onPress={() => showToast(t('messages.composer.attachSoon'))} style={({ pressed }) => [styles.side, { opacity: pressed ? 0.5 : 1 }]}>
          <PaperclipIcon color={colors.textSecondary} />
        </Pressable>
        {/* Высоту поля считает невидимая копия текста: растёт до ~5 строк, дальше текст прокручивается внутри */}
        <View style={[styles.inputWrap, { height: draft === '' ? MIN_H : Math.max(MIN_H, Math.min(MAX_H, height + 12)) }]}>
          <TextInput
            accessibilityLabel={t('messages.composer.message')}
            value={draft}
            onChangeText={setDraft}
            placeholder={t('messages.composer.message')}
            placeholderTextColor={colors.muted}
            selectionColor={colors.accent}
            multiline
            scrollEnabled={height + 12 > MAX_H}
            style={[type.body, styles.input, noOutline, breakWords, { color: colors.text }]}
          />
          <Text pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no" onLayout={(event) => setHeight(Math.ceil(event.nativeEvent.layout.height))} style={[type.body, breakWords, styles.mirror]}>
            {`${draft}​`}
          </Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="GIF" hitSlop={SLOP} onPress={() => showToast(t('messages.composer.gifSoon'))} style={({ pressed }) => [styles.side, { opacity: pressed ? 0.5 : 1 }]}>
          <Text style={[type.footnote, { color: colors.textSecondary, fontWeight: '900', letterSpacing: 0.3 }]}>GIF</Text>
        </Pressable>
        {hasText ? (
          <Pressable accessibilityRole="button" accessibilityLabel={t('common.send')} hitSlop={SLOP} onPress={send} style={({ pressed }) => [styles.send, { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 }]}>
            <SendIcon color={colors.onPrimary} />
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel={t('messages.composer.voice')} hitSlop={SLOP} onPress={() => showToast(t('messages.composer.voiceSoon'))} style={({ pressed }) => [styles.send, { opacity: pressed ? 0.5 : 1 }]}>
            <MicIcon color={colors.textSecondary} />
          </Pressable>
        )}
      </View>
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
});
