import { MESSAGE_REACTIONS } from '@app/shared';
import { useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { breakWords } from '../../ui/breakWords';
import { copyText } from '../../ui/copyText';
import { Popover, PopoverItem, PopoverSeparator, useAnchor, type Rect } from '../../ui/Popover';
import { PencilIcon, TrashIcon } from '../../ui/icons';
import { radius, rounded, type, useColors, circle, bar } from '../../ui/theme';
import { showToast } from '../../ui/toastStore';
import { timeLabel } from '../forum/chat';
import { AttachmentsBlock, GifBlock, ShareBlock } from './BubbleParts';
import type { ChatMessage } from './thread';
import { highlightParts } from './chatSearch';
import { ChecksIcon, CopyIcon, ForwardIcon, ReplyArrowIcon } from './MessageIcons';
import { t } from '../../i18n';

const RADIUS = radius.xl;
const TAIL = 4;
const SWIPE = 56;
const native = Platform.OS !== 'web';

type Props = {
  message: ChatMessage;
  first: boolean;
  last: boolean;
  highlighted?: boolean;
  // Поиск по переписке: найденное в тексте подсвечивается (цвета пузыря меняются местами)
  searchQuery?: string;
  onReply: (message: ChatMessage) => void;
  onReact: (message: ChatMessage, emoji: string | null) => void;
  onForward: (message: ChatMessage) => void;
  onEdit: (message: ChatMessage) => void;
  onDelete: (message: ChatMessage) => void;
  onRetry: (message: ChatMessage) => void;
  onOpenPhoto: (message: ChatMessage, index: number) => void;
  onOpenFile: (fileId: string, name: string) => void;
  onOpenQuote: (messageId: string) => void;
};

// Пузырь сообщения как в Telegram: мои справа (цвет primary), чужие слева; под ним реакции.
// Долгое нажатие — меню (реакции, «Ответить», «Копировать», «Переслать», «Изменить» у своего текста, «Удалить»); свайп вправо — «Ответить».
// Не ушедшее сообщение — бледное, под ним «Не отправлено · Повторить»
export function MessageBubble({ message, first, last, highlighted = false, searchQuery = '', onReply, onReact, onForward, onEdit, onDelete, onRetry, onOpenPhoto, onOpenFile, onOpenQuote }: Props) {
  const colors = useColors();
  const mine = message.mine;
  const sending = message.pending === true || message.failed === true;
  const { width: screenWidth } = useWindowDimensions();
  const [expanded, setExpanded] = useState(false);
  // Очень длинное сообщение сворачиваем до 15 строк с кнопкой «Читать полностью»
  const long = (message.text?.length ?? 0) > 560 || (message.text?.split('\n').length ?? 0) > 15;
  const anchor = useAnchor();
  const [menuAt, setMenuAt] = useState<Rect | null>(null);

  const bubble = mine ? colors.primary : colors.surfaceSecondary;
  const text = mine ? colors.onPrimary : colors.textPrimary;
  const soft = mine ? colors.onPrimary : colors.textSecondary;
  const border = colors.border;
  const dim = mine ? 0.7 : 1;

  const shift = useRef(new Animated.Value(0)).current;
  const latest = useRef({ message, onReply });
  latest.current = { message, onReply };
  // Свайп вправо — «Ответить»
  const start = useRef(0);
  const swipe = {
    onTouchStart: (event: { nativeEvent: { pageX: number } }) => {
      start.current = event.nativeEvent.pageX;
    },
    onTouchMove: (event: { nativeEvent: { pageX: number } }) => shift.setValue(Math.max(0, Math.min(event.nativeEvent.pageX - start.current, 80))),
    onTouchEnd: () => {
      shift.stopAnimation((value) => {
        if (value >= SWIPE) latest.current.onReply(latest.current.message);
      });
      Animated.spring(shift, { toValue: 0, speed: 24, bounciness: 0, useNativeDriver: native }).start();
    },
  };

  const corners = mine
    ? { borderTopLeftRadius: RADIUS, borderTopRightRadius: RADIUS, borderBottomLeftRadius: RADIUS, borderBottomRightRadius: last ? TAIL : RADIUS, borderCurve: 'continuous' as const }
    : { borderTopLeftRadius: RADIUS, borderTopRightRadius: RADIUS, borderBottomRightRadius: RADIUS, borderBottomLeftRadius: last ? TAIL : RADIUS, borderCurve: 'continuous' as const };

  const close = () => setMenuAt(null);
  const myReaction = message.reactions.find((item) => item.mine)?.emoji ?? null;
  const quoted = message.replyTo;

  return (
    <View style={{ marginTop: first ? 10 : 2 }}>
      <Animated.View {...swipe} style={[styles.row, mine ? styles.mine : styles.theirs, { transform: [{ translateX: shift }] }]}>
        <View style={[styles.column, { maxWidth: screenWidth * 0.78 }, mine ? styles.columnMine : styles.columnTheirs]}>
          <View ref={anchor.ref} collapsable={false}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('messages.bubble.message')}
              delayLongPress={350}
              onLongPress={() => (message.pending ? undefined : anchor.measure(setMenuAt))}
              style={[styles.bubble, corners, { backgroundColor: bubble, opacity: sending ? 0.6 : 1 }, highlighted ? { borderWidth: 2, borderColor: colors.textSecondary } : null]}
            >
              {message.forwardedFrom ? (
                <Text numberOfLines={1} style={[type.footnote, styles.forwarded, { color: soft, opacity: dim }]}>
                  {t('messages.bubble.forwardedFrom', { name: message.forwardedFrom })}
                </Text>
              ) : null}
              {quoted ? (
                <Pressable accessibilityRole="button" accessibilityLabel={t('messages.bubble.openQuote')} onPress={() => onOpenQuote(quoted.messageId)} style={styles.quote}>
                  <View style={[styles.quoteBar, { backgroundColor: mine ? colors.onPrimary : colors.primary }]} />
                  <View style={{ flexShrink: 1, minWidth: 0 }}>
                    <Text numberOfLines={1} style={[type.footnote, { color: text, fontWeight: '700' }]}>
                      {quoted.mine ? t('messages.bubble.you') : quoted.senderName}
                    </Text>
                    <Text numberOfLines={1} style={[type.footnote, { color: soft, opacity: dim }]}>
                      {quoted.text ?? (quoted.kind === 'photo' ? t('messages.bubble.photo') : quoted.kind === 'gif' ? 'GIF' : t('messages.bubble.attachment'))}
                    </Text>
                  </View>
                </Pressable>
              ) : null}
              {/* «Ответ на историю»: превью истории — над GIF и текстом ответа */}
              {message.share?.type === 'story' ? <ShareBlock share={message.share} color={text} soft={soft} border={border} bubble={bubble} /> : null}
              {message.attachments.length > 0 ? <AttachmentsBlock items={message.attachments} mine={mine} onOpenPhoto={(index) => onOpenPhoto(message, index)} onOpenFile={onOpenFile} /> : null}
              {message.gif ? <GifBlock gif={message.gif} /> : null}
              {message.share && message.share.type !== 'story' ? <ShareBlock share={message.share} color={text} soft={soft} border={border} bubble={bubble} /> : null}
              {message.text ? (
                <View>
                  <Text numberOfLines={long && !expanded ? 15 : undefined} style={[type.body, breakWords, { color: text }]}>
                    {searchQuery
                      ? highlightParts(message.text, searchQuery).map((part, index) =>
                          part.match ? (
                            <Text key={index} style={{ backgroundColor: text, color: bubble }}>
                              {part.text}
                            </Text>
                          ) : (
                            part.text
                          ),
                        )
                      : message.text}
                  </Text>
                  {long ? (
                    // Text с onPress, а не Pressable: внутри пузыря (он сам кнопка) вложенная кнопка в браузере недопустима
                    <Text onPress={() => setExpanded((value) => !value)} suppressHighlighting accessibilityLabel={expanded ? t('messages.bubble.collapse') : t('messages.bubble.readFull')} style={[type.subhead, { color: text, fontWeight: '700', paddingTop: 4 }]}>
                      {expanded ? t('messages.bubble.collapse') : t('messages.bubble.readFull')}
                    </Text>
                  ) : null}
                </View>
              ) : null}
              <View style={styles.meta}>
                {message.editedAt ? <Text style={[type.caption, { color: soft, opacity: 0.75 }]}>{t('messages.bubble.edited')}</Text> : null}
                <Text style={[type.caption, { color: soft, opacity: 0.75 }]}>{timeLabel(new Date(message.createdAt))}</Text>
                {mine && !sending ? <ChecksIcon color={soft} double={message.read} /> : null}
              </View>
            </Pressable>
          </View>
          {message.reactions.length > 0 ? (
            <View style={[styles.reactions, mine ? styles.reactionsMine : null]}>
              {message.reactions.map((reaction, i) => (
                // Своя реакция снимается нажатием; на чужую нажатие ставит такую же
                <Pressable
                  key={`${reaction.emoji}-${i}`}
                  accessibilityRole="button"
                  accessibilityLabel={t('messages.bubble.reaction', { emoji: reaction.emoji })}
                  onPress={() => onReact(message, reaction.mine ? null : reaction.emoji)}
                  style={[styles.reaction, { backgroundColor: reaction.mine ? colors.fillActive : colors.surfaceSecondary, borderColor: colors.background }]}
                >
                  <Text style={styles.emoji}>{reaction.emoji}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          {message.failed ? (
            <Text onPress={() => onRetry(message)} suppressHighlighting accessibilityRole="button" style={[type.caption, styles.failed, { color: colors.danger }]}>
              {t('messages.bubble.failed')}
            </Text>
          ) : null}
        </View>
      </Animated.View>

      <Popover visible={menuAt !== null} anchor={menuAt} onClose={close}>
        <View style={styles.emojiRow}>
          {MESSAGE_REACTIONS.map((emoji) => (
            <Pressable
              key={emoji}
              accessibilityRole="button"
              accessibilityLabel={t('messages.bubble.reaction', { emoji })}
              onPress={() => {
                close();
                onReact(message, myReaction === emoji ? null : emoji);
              }}
              style={({ pressed }) => [styles.emojiButton, { opacity: pressed ? 0.5 : 1 }, myReaction === emoji ? { backgroundColor: colors.fill, ...circle(38) } : null]}
            >
              <Text style={styles.emojiBig}>{emoji}</Text>
            </Pressable>
          ))}
        </View>
        <PopoverItem
          title={t('messages.bubble.reply')}
          icon={<ReplyArrowIcon color={colors.textPrimary} />}
          onPress={() => {
            close();
            onReply(message);
          }}
        />
        <PopoverItem
          title={t('common.copy')}
          icon={<CopyIcon color={colors.textPrimary} />}
          onPress={() => {
            close();
            if (message.text) void copyText(message.text).then((done) => done && showToast(t('common.copied')));
            else showToast(t('messages.bubble.nothingToCopy'));
          }}
        />
        <PopoverItem
          title={t('messages.bubble.forward')}
          icon={<ForwardIcon color={colors.textPrimary} />}
          onPress={() => {
            close();
            onForward(message);
          }}
        />
        {mine && message.text && !message.forwardedFrom && !sending ? (
          <PopoverItem
            title={t('messages.bubble.edit')}
            icon={<PencilIcon color={colors.textPrimary} size={20} />}
            onPress={() => {
              close();
              onEdit(message);
            }}
          />
        ) : null}
        <PopoverSeparator />
        <PopoverItem
          danger
          first
          title={t('common.delete')}
          icon={<TrashIcon color={colors.danger} />}
          onPress={() => {
            close();
            onDelete(message);
          }}
        />
      </Popover>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, paddingHorizontal: 12 },
  mine: { justifyContent: 'flex-end' },
  theirs: { justifyContent: 'flex-start' },
  column: { minWidth: 0, flexShrink: 1 },
  columnMine: { alignItems: 'flex-end' },
  columnTheirs: { alignItems: 'flex-start' },
  bubble: { paddingHorizontal: 11, paddingTop: 7, paddingBottom: 5, gap: 5, maxWidth: '100%', minWidth: 0 },
  forwarded: { fontStyle: 'italic' },
  quote: { flexDirection: 'row', gap: 8, alignItems: 'stretch', minWidth: 120 },
  quoteBar: { width: 3, ...bar(3) },
  meta: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: 4, marginTop: -2 },
  reactions: { flexDirection: 'row', gap: 4, marginTop: -6, marginHorizontal: 8 },
  reactionsMine: { justifyContent: 'flex-end' },
  reaction: { ...rounded('sm'), borderWidth: 2, paddingHorizontal: 6, height: 24, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 13 },
  failed: { marginTop: 4, marginHorizontal: 4, fontWeight: '600' },
  emojiRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8, paddingVertical: 6 },
  emojiButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  emojiBig: { fontSize: 24 },
});
