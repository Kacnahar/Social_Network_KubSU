import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { Avatar } from '../../ui/Avatar';
import { breakWords } from '../../ui/breakWords';
import { BackIcon, FlagIcon, LinkIcon, TrashIcon } from '../../ui/icons';
import { copyText } from '../../ui/copyText';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { radius, rounded, type, useColors, useReduceMotion, bar } from '../../ui/theme';
import { PhotoViewer } from '../ads/detail/AdGallery';
import { BubbleAttachments } from './AttachmentParts';
import { attachmentsPreview, type Attachment } from './attachments';
import { blockedMessage, replyPreview, timeLabel } from './chat';
import { TickIcon } from './ForumIcons';
import { LIKE_REACTION, REACTIONS, reactionsOf, toggleReaction, useMyReactions, type Reply, type Topic } from './forum';
import { TeacherBadge } from './TopicBody';

const native = Platform.OS !== 'web';
const AVATAR = 28;
const RADIUS = radius.xl;
const TAIL = 4;
const SWIPE_TO_REPLY = 56;

type Props = {
  reply: Reply;
  topic: Topic;
  // Серия: имя над первым пузырём, аватарка у последнего, «хвостик» только у последнего
  first: boolean;
  last: boolean;
  mine: boolean;
  // Сообщение, на которое отвечает это (для цитаты)
  quoted: Reply | undefined;
  canReact: boolean;
  canMark: boolean;
  appear: boolean;
  highlighted: boolean;
  onReply: (reply: Reply) => void;
  onJump: (replyId: string) => void;
  onMarkBest: (reply: Reply) => void;
  onInvite: () => void;
  // Нажали на файл во вложениях — скачать
  onOpenFile: (item: Attachment) => void;
  // ❤️ — настоящий лайк сообщения
  onLike: (reply: Reply) => void;
  onDelete: (reply: Reply) => void;
  // «Пожаловаться»: окно причин и отправка на сервер — у экрана темы
  onReport: (reply: Reply) => void;
};

// Сообщение чата: пузырь (мои справа, чужие слева), цитата, реакции; свайп вправо или долгое нажатие — «Ответить» и другое
export function ChatBubble({ reply, topic, first, last, mine, quoted, canReact, canMark, appear, highlighted, onReply, onJump, onMarkBest, onInvite, onOpenFile, onLike, onDelete, onReport }: Props) {
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  const text = reply.text.trim();
  const attachments = reply.attachments ?? [];
  const imageUris = attachments.filter((item) => item.kind === 'image').map((item) => item.uri);
  const [viewer, setViewer] = useState<number | null>(null);
  const isBest = topic.bestReplyId === reply.replyId;
  const isTopicAuthor = reply.authorId === topic.authorId;
  const reactions = reactionsOf(reply, useMyReactions());
  const react = (emoji: string) => (emoji === LIKE_REACTION ? onLike(reply) : toggleReaction(reply.replyId, emoji));
  const anchor = useAnchor();
  const [menuAt, setMenuAt] = useState<Rect | null>(null);

  const bubbleColor = mine ? colors.primary : colors.surfaceSecondary;
  const textColor = mine ? colors.onPrimary : colors.textPrimary;
  const softColor = mine ? colors.onPrimary : colors.textSecondary;

  // Появление нового сообщения: плавно снизу
  const progress = useRef(new Animated.Value(appear && !reduceMotion ? 0 : 1)).current;
  useEffect(() => {
    if (appear && !reduceMotion) Animated.timing(progress, { toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
  }, [appear, reduceMotion, progress]);

  // Подсветка, когда к сообщению перешли по цитате или по «Есть лучший ответ»
  const flash = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!highlighted) return;
    flash.setValue(0);
    Animated.sequence([Animated.timing(flash, { toValue: 0.3, duration: 150, useNativeDriver: native }), Animated.timing(flash, { toValue: 0, duration: 1300, useNativeDriver: native })]).start();
  }, [highlighted, flash]);

  // Свайп вправо — «Ответить»: пузырь тянется за пальцем и пружинит обратно; значок стрелки проявляется
  const shift = useRef(new Animated.Value(0)).current;
  const latest = useRef({ reply, canReact, onReply, onInvite });
  latest.current = { reply, canReact, onReply, onInvite };
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_event, g) => g.dx > 12 && g.dx > Math.abs(g.dy) * 2,
      onPanResponderMove: (_event, g) => shift.setValue(Math.max(0, Math.min(g.dx, 80))),
      onPanResponderRelease: (_event, g) => {
        if (g.dx >= SWIPE_TO_REPLY) (latest.current.canReact ? latest.current.onReply : latest.current.onInvite)(latest.current.reply);
        Animated.spring(shift, { toValue: 0, speed: 24, bounciness: 0, useNativeDriver: native }).start();
      },
      onPanResponderTerminate: () => Animated.spring(shift, { toValue: 0, speed: 24, bounciness: 0, useNativeDriver: native }).start(),
    }),
  ).current;

  const corners = mine
    ? { borderTopLeftRadius: RADIUS, borderTopRightRadius: RADIUS, borderBottomLeftRadius: RADIUS, borderBottomRightRadius: last ? TAIL : RADIUS, borderCurve: 'continuous' as const }
    : { borderTopLeftRadius: RADIUS, borderTopRightRadius: RADIUS, borderBottomRightRadius: RADIUS, borderBottomLeftRadius: last ? TAIL : RADIUS, borderCurve: 'continuous' as const };

  const close = () => setMenuAt(null);

  // Сообщение от того, с кем блокировка: серая заглушка без реакций, меню и ответа
  if (reply.fromBlocked) {
    return (
      <Animated.View style={{ opacity: progress }}>
        <View style={[styles.wrap, { marginTop: first ? 12 : 2 }]}>
          <View style={[styles.row, styles.rowTheirs]}>
            <View style={styles.avatarCol} />
            <View style={[styles.bubble, corners, { backgroundColor: colors.surfaceSecondary }]}>
              <Text style={[type.body, breakWords, { color: colors.textSecondary, fontStyle: 'italic' }]}>{blockedMessage()}</Text>
            </View>
          </View>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={{ opacity: progress, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}>
      <View style={[styles.wrap, { marginTop: first ? 12 : 2 }]}>
        <Animated.View pointerEvents="none" style={[styles.swipeHint, { opacity: shift.interpolate({ inputRange: [0, SWIPE_TO_REPLY], outputRange: [0, 1], extrapolate: 'clamp' }) }]}>
          <BackIcon color={colors.textSecondary} size={20} />
        </Animated.View>
        <Animated.View {...pan.panHandlers} style={[styles.row, mine ? styles.rowMine : styles.rowTheirs, { transform: [{ translateX: shift }] }]}>
          {!mine ? (
            <View style={styles.avatarCol}>
              {last ? <Avatar avatarUrl={reply.authorAvatar ?? null} name={reply.author} size={AVATAR} /> : null}
            </View>
          ) : null}
          <View style={[styles.column, mine ? styles.columnMine : styles.columnTheirs]}>
            {first && !mine ? (
              <View style={styles.nameLine}>
                <Text numberOfLines={1} style={[type.footnote, styles.name, { color: colors.textSecondary }]}>
                  {reply.author}
                </Text>
                {reply.authorRole === 'teacher' ? <TeacherBadge /> : null}
                {isTopicAuthor ? (
                  <View style={[styles.badge, { backgroundColor: colors.surfaceSecondary }]}>
                    <Text style={[type.caption, styles.badgeText, { color: colors.textPrimary }]}>{t('catalog.forum.bubble.author')}</Text>
                  </View>
                ) : null}
              </View>
            ) : null}
            <View ref={anchor.ref} collapsable={false} style={styles.anchor}>
              {/* Пузырь без роли «кнопка»: внутри есть своя кнопка-цитата, а кнопка в кнопке в браузере недопустима */}
              <Pressable
                accessible
                accessibilityLabel={t('catalog.forum.bubble.label', { who: mine ? t('catalog.forum.bubble.mine') : reply.author, text: text || attachmentsPreview(attachments) })}
                delayLongPress={350}
                onLongPress={() => anchor.measure(setMenuAt)}
                style={[styles.bubble, corners, { backgroundColor: bubbleColor }, isBest && { borderWidth: 1, borderColor: mine ? colors.onPrimary : colors.primary }]}
              >
                {isBest ? (
                  <View style={styles.best}>
                    <TickIcon color={textColor} size={11} />
                    <Text style={[type.caption, styles.bestText, { color: textColor }]}>{t('catalog.forum.bubble.best')}</Text>
                  </View>
                ) : null}
                {quoted ? (
                  <Pressable accessibilityRole="button" accessibilityLabel={t('catalog.forum.bubble.jump', { name: quoted.author })} onPress={() => onJump(quoted.replyId)} style={styles.quote}>
                    <View style={[styles.quoteTint, { backgroundColor: mine ? colors.onPrimary : colors.primary }]} />
                    <View style={[styles.quoteBar, { backgroundColor: mine ? colors.onPrimary : colors.primary }]} />
                    <View style={styles.quoteText}>
                      <Text numberOfLines={1} style={[type.footnote, styles.quoteName, { color: textColor }]}>
                        {quoted.author}
                      </Text>
                      <Text numberOfLines={1} style={[type.footnote, { color: softColor }]}>
                        {replyPreview(quoted)}
                      </Text>
                    </View>
                  </Pressable>
                ) : null}
                {attachments.length > 0 ? (
                  <BubbleAttachments items={attachments} tone={mine ? 'onPrimary' : 'normal'} onOpenImage={setViewer} onOpenFile={onOpenFile} />
                ) : null}
                {/* Невидимый хвост текста оставляет место под время в правом нижнем углу */}
                {text ? (
                  <Text style={[type.body, breakWords, { color: textColor }]}>
                    {text}
                    <Text style={styles.timeGap}>{'\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0'}</Text>
                  </Text>
                ) : (
                  <View style={styles.timeRoom} />
                )}
                <Text style={[type.caption, styles.time, { color: softColor }]}>{timeLabel(new Date(reply.createdAt))}</Text>
                <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, corners, { backgroundColor: mine ? colors.onPrimary : colors.primary, opacity: flash }]} />
              </Pressable>
            </View>
            {reactions.length > 0 ? (
              <View style={[styles.reactions, mine && styles.reactionsMine]}>
                {reactions.map((chip) => (
                  <Pressable
                    key={chip.emoji}
                    accessibilityRole="button"
                    accessibilityLabel={t(chip.mine ? 'catalog.forum.bubble.reactionCountMine' : 'catalog.forum.bubble.reactionCount', { emoji: chip.emoji, count: chip.count })}
                    onPress={() => (canReact ? react(chip.emoji) : onInvite())}
                    style={[styles.chip, { backgroundColor: colors.fill, borderColor: chip.mine ? colors.primary : colors.border }]}
                  >
                    <Text style={styles.chipEmoji}>{chip.emoji}</Text>
                    <Text style={[type.caption, { color: colors.textPrimary }]}>{chip.count}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        </Animated.View>
      </View>

      <PhotoViewer photos={imageUris} start={viewer} onClose={() => setViewer(null)} />
      <Popover visible={menuAt !== null} anchor={menuAt} onClose={close}>
        <View style={styles.emojiRow}>
          {REACTIONS.map((emoji) => (
            <Pressable
              key={emoji}
              accessibilityRole="button"
              accessibilityLabel={t('catalog.forum.bubble.reaction', { emoji })}
              onPress={() => {
                close();
                if (canReact) react(emoji);
                else onInvite();
              }}
              style={({ pressed }) => [styles.emojiButton, { opacity: pressed ? 0.5 : 1 }]}
            >
              <Text style={styles.emoji}>{emoji}</Text>
            </Pressable>
          ))}
        </View>
        <PopoverItem
          compact
          title={t('catalog.forum.bubble.reply')}
          icon={<BackIcon color={colors.textPrimary} size={18} />}
          onPress={() => {
            close();
            if (canReact) onReply(reply);
            else onInvite();
          }}
        />
        <PopoverItem
          compact
          title={t('common.copy')}
          icon={<LinkIcon color={colors.textPrimary} />}
          onPress={() => {
            close();
            void copyText(text || attachmentsPreview(attachments));
          }}
        />
        {canMark ? (
          <PopoverItem
            compact
            title={isBest ? t('catalog.forum.bubble.unmarkBest') : t('catalog.forum.bubble.best')}
            icon={<TickIcon color={colors.textPrimary} size={16} />}
            onPress={() => {
              close();
              onMarkBest(reply);
            }}
          />
        ) : null}
        {reply.canDelete ? (
          <PopoverItem
            compact
            danger
            title={t('common.delete')}
            icon={<TrashIcon color={colors.danger} />}
            onPress={() => {
              close();
              onDelete(reply);
            }}
          />
        ) : null}
        {!mine ? (
          <PopoverItem
            compact
            title={t('common.report')}
            icon={<FlagIcon color={colors.textPrimary} />}
            onPress={() => {
              close();
              onReport(reply);
            }}
          />
        ) : null}
      </Popover>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { justifyContent: 'center' },
  swipeHint: { position: 'absolute', left: 4, top: 0, bottom: 0, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  rowTheirs: { justifyContent: 'flex-start' },
  rowMine: { justifyContent: 'flex-end' },
  avatarCol: { width: AVATAR, height: AVATAR },
  column: { maxWidth: '80%', minWidth: 0, flexShrink: 1, gap: 3 },
  anchor: { maxWidth: '100%' },
  columnTheirs: { alignItems: 'flex-start' },
  columnMine: { alignItems: 'flex-end' },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 4, flexWrap: 'wrap' },
  name: { fontWeight: '600', flexShrink: 1 },
  badge: { paddingHorizontal: 7, paddingVertical: 1, ...rounded('sm') },
  badgeText: { fontWeight: '600' },
  bubble: { paddingHorizontal: 12, paddingTop: 7, paddingBottom: 7, gap: 4, overflow: 'hidden', minWidth: 64, maxWidth: '100%', flexShrink: 1 },
  best: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bestText: { fontWeight: '700' },
  quote: { flexDirection: 'row', alignItems: 'stretch', gap: 8, ...rounded('sm'), overflow: 'hidden', paddingRight: 8, paddingVertical: 4, minHeight: 44, minWidth: 0, flexShrink: 1 },
  quoteTint: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, opacity: 0.12 },
  quoteBar: { width: 3, ...bar(3) },
  quoteText: { flexShrink: 1, minWidth: 0, justifyContent: 'center' },
  quoteName: { fontWeight: '700' },
  timeRoom: { height: 12 },
  timeGap: { fontSize: 11, opacity: 0 },
  time: { position: 'absolute', right: 10, bottom: 6 },
  reactions: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, paddingLeft: 4 },
  reactionsMine: { justifyContent: 'flex-end', paddingLeft: 0, paddingRight: 4 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 2, ...rounded('sm'), borderWidth: 1, minHeight: 24 },
  chipEmoji: { fontSize: 13, lineHeight: 17 },
  emojiRow: { flexDirection: 'row', paddingHorizontal: 4 },
  emojiButton: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 24, lineHeight: 30 },
});
