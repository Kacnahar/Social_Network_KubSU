import { useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { breakWords } from '../../ui/breakWords';
import { useRouter } from 'expo-router';
import { openProfile, openStories, RingAvatar } from './people';
import { copyText } from '../../ui/copyText';
import { Popover, PopoverItem, PopoverSeparator, useAnchor, type Rect } from '../../ui/Popover';
import { TrashIcon } from '../../ui/icons';
import { type, useColors } from '../../ui/theme';
import { showToast } from '../../ui/toastStore';
import { ME, PEOPLE, REACTION_CHOICES, type Message } from '../../mocks/messages';
import { timeLabel } from '../forum/chat';
import { EventBlock, FileBlock, GifBlock, PhotoBlock, StoryReplyBlock, VoiceBlock } from './BubbleParts';
import { ChecksIcon, CopyIcon, ForwardIcon, ReplyArrowIcon } from './MessageIcons';
import { t } from '../../i18n';

const RADIUS = 16;
const TAIL = 4;
const AVATAR = 28;
const SWIPE = 56;
const native = Platform.OS !== 'web';

type Props = {
  message: Message;
  first: boolean;
  last: boolean;
  group: boolean;
  quoted: Message | undefined;
  onReply: (message: Message) => void;
  onReact: (message: Message, emoji: string) => void;
};

// Пузырь сообщения как в Telegram: мои справа (цвет primary), чужие слева; под ним реакции.
// Долгое нажатие — меню (реакции, «Ответить», «Копировать», «Переслать», «Удалить»); свайп вправо — «Ответить»
export function MessageBubble({ message, first, last, group, quoted, onReply, onReact }: Props) {
  const colors = useColors();
  const mine = message.from === ME;
  const person = PEOPLE[message.from];
  const router = useRouter();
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
    ? { borderTopLeftRadius: RADIUS, borderTopRightRadius: RADIUS, borderBottomLeftRadius: RADIUS, borderBottomRightRadius: last ? TAIL : RADIUS }
    : { borderTopLeftRadius: RADIUS, borderTopRightRadius: RADIUS, borderBottomRightRadius: RADIUS, borderBottomLeftRadius: last ? TAIL : RADIUS };

  const close = () => setMenuAt(null);
  const seed = message.id.length + message.at.length;

  return (
    <View style={{ marginTop: first ? 10 : 2 }}>
      <Animated.View {...swipe} style={[styles.row, mine ? styles.mine : styles.theirs, { transform: [{ translateX: shift }] }]}>
        {!mine && group ? <View style={styles.avatarCol}>{last ? <RingAvatar personId={message.from} name={person?.name ?? '?'} size={AVATAR} onPress={() => (person?.story ? openStories(router, message.from) : openProfile(router, message.from))} /> : null}</View> : null}
        <View style={[styles.column, { maxWidth: screenWidth * 0.78 }, mine ? styles.columnMine : styles.columnTheirs]}>
          <View ref={anchor.ref} collapsable={false}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('messages.bubble.message')}
              delayLongPress={350}
              onLongPress={() => anchor.measure(setMenuAt)}
              style={[styles.bubble, corners, { backgroundColor: bubble }]}
            >
              {first && !mine && group ? (
                <Text numberOfLines={1} onPress={() => openProfile(router, message.from)} suppressHighlighting accessibilityLabel={t('messages.bubble.profile', { name: person?.name })} style={[type.footnote, styles.sender, { color: colors.text }]}>
                  {person?.name}
                </Text>
              ) : null}
              {message.forwardedFrom ? (
                <Text numberOfLines={1} style={[type.footnote, styles.forwarded, { color: soft, opacity: dim }]}>
                  {t('messages.bubble.forwardedFrom', { name: message.forwardedFrom })}
                </Text>
              ) : null}
              {quoted ? (
                <View style={styles.quote}>
                  <View style={[styles.quoteBar, { backgroundColor: mine ? colors.onPrimary : colors.primary }]} />
                  <View style={{ flexShrink: 1, minWidth: 0 }}>
                    <Text numberOfLines={1} style={[type.footnote, { color: text, fontWeight: '700' }]}>
                      {quoted.from === ME ? t('messages.bubble.you') : (PEOPLE[quoted.from]?.name ?? '')}
                    </Text>
                    <Text numberOfLines={1} style={[type.footnote, { color: soft, opacity: dim }]}>
                      {quoted.text ?? (quoted.photos ? t('messages.bubble.photo') : quoted.voice ? t('messages.bubble.voice') : t('messages.bubble.attachment'))}
                    </Text>
                  </View>
                </View>
              ) : null}
              {message.storyReply ? <StoryReplyBlock caption={message.storyReply.caption} tint={message.storyReply.tint} mine={mine} color={text} soft={soft} /> : null}
              {message.photos ? <PhotoBlock count={message.photos} seed={seed} /> : null}
              {message.gif ? <GifBlock title={message.gif} /> : null}
              {message.voice ? <VoiceBlock seconds={message.voice.seconds} color={text} soft={soft} bubble={bubble} /> : null}
              {message.file ? <FileBlock name={message.file.name} size={message.file.size} color={text} soft={soft} bubble={bubble} /> : null}
              {message.event ? <EventBlock title={message.event.title} when={message.event.when} place={message.event.place} color={text} soft={soft} border={border} bubble={bubble} /> : null}
              {message.text ? (
                <View>
                  <Text numberOfLines={long && !expanded ? 15 : undefined} style={[type.body, breakWords, { color: text }]}>
                    {message.text}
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
                <Text style={[type.caption, { color: soft, opacity: 0.75 }]}>{timeLabel(new Date(message.at))}</Text>
                {mine ? <ChecksIcon color={soft} double={message.read === true} /> : null}
              </View>
            </Pressable>
          </View>
          {message.reactions && message.reactions.length > 0 ? (
            <View style={[styles.reactions, mine ? styles.reactionsMine : null]}>
              {message.reactions.map((emoji, i) => (
                <View key={`${emoji}-${i}`} style={[styles.reaction, { backgroundColor: colors.surfaceSecondary, borderColor: colors.background }]}>
                  <Text style={styles.emoji}>{emoji}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </Animated.View>

      <Popover visible={menuAt !== null} anchor={menuAt} onClose={close}>
        <View style={styles.emojiRow}>
          {REACTION_CHOICES.map((emoji) => (
            <Pressable
              key={emoji}
              accessibilityRole="button"
              accessibilityLabel={t('messages.bubble.reaction', { emoji })}
              onPress={() => {
                close();
                onReact(message, emoji);
              }}
              style={({ pressed }) => [styles.emojiButton, { opacity: pressed ? 0.5 : 1 }]}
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
            showToast(t('messages.bubble.forwardSoon'));
          }}
        />
        <PopoverSeparator />
        <PopoverItem
          danger
          first
          title={t('common.delete')}
          icon={<TrashIcon color={colors.danger} />}
          onPress={() => {
            close();
            showToast(t('messages.bubble.deleteSoon'));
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
  avatarCol: { width: AVATAR + 2, alignItems: 'center', justifyContent: 'flex-end' },
  column: { minWidth: 0, flexShrink: 1 },
  columnMine: { alignItems: 'flex-end' },
  columnTheirs: { alignItems: 'flex-start' },
  bubble: { paddingHorizontal: 11, paddingTop: 7, paddingBottom: 5, gap: 5, maxWidth: '100%', minWidth: 0 },
  sender: { fontWeight: '700' },
  forwarded: { fontStyle: 'italic' },
  quote: { flexDirection: 'row', gap: 8, alignItems: 'stretch', minWidth: 120 },
  quoteBar: { width: 3, borderRadius: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: 4, marginTop: -2 },
  reactions: { flexDirection: 'row', gap: 4, marginTop: -6, marginHorizontal: 8 },
  reactionsMine: { justifyContent: 'flex-end' },
  reaction: { borderRadius: 11, borderWidth: 2, paddingHorizontal: 6, height: 24, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 13 },
  emojiRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8, paddingVertical: 6 },
  emojiButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  emojiBig: { fontSize: 24 },
});
