import { can } from '@app/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatBubble } from '../../features/forum/ChatBubble';
import { TickIcon } from '../../features/forum/ForumIcons';
import { useGuestInvite } from '../../features/forum/GuestInvite';
import { uploadAttachment, type Attachment } from '../../features/forum/attachments';
import { ReplyComposer } from '../../features/forum/ReplyComposer';
import { TopicBody } from '../../features/forum/TopicBody';
import { TypingIndicator } from '../../features/forum/TypingDots';
import { buildChat, participantsLine } from '../../features/forum/chat';
import { LIVE_SCRIPT, addReply, categoryLabel, isForumLiked, isLiveTopic, isMe, toggleBestReply, toggleForumLike, topicById, useReplies, useTopics, type Reply } from '../../features/forum/forum';
import { useSignedIn } from '../../lib/session';
import { BackButton } from '../../ui/BackButton';
import { Body, Button, Screen, Title } from '../../ui/components';
import { BackIcon } from '../../ui/icons';
import { type, useColors, useReduceMotion } from '../../ui/theme';

type Scroller = { scrollTo: (options: { y: number; animated?: boolean }) => void; scrollToEnd: (options?: { animated?: boolean }) => void };

const BOTTOM_GAP = 80;
const native = Platform.OS !== 'web';

// Экран темы как чат: сверху карточка поста автора (при прокрутке сворачивается в плашку с заголовком),
// ниже сообщения пузырями — мои справа, чужие слева; ответ-цитата, реакции, лучший ответ, «печатает…»
export default function ForumTopicScreen() {
  const router = useRouter();
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const { account, profile } = useSignedIn();
  const topics = useTopics();
  const allReplies = useReplies();
  const invite = useGuestInvite();
  const topic = topicById(topics, topicId);
  const [now] = useState(() => new Date());
  const canReact = can(account.role, 'react');
  const me = useMemo(() => ({ id: profile?.profileId, name: profile?.displayName }), [profile?.profileId, profile?.displayName]);
  const [replyTo, setReplyTo] = useState<Reply | null>(null);
  const [focusKey, setFocusKey] = useState(0);
  const [liked, setLiked] = useState(() => isForumLiked(topicId));
  const [typing, setTyping] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [atBottom, setAtBottom] = useState(true);
  const [newCount, setNewCount] = useState(0);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/catalog/forum'));

  const replies = useMemo(() => allReplies.filter((item) => item.topicId === topicId), [allReplies, topicId]);
  const chat = useMemo(() => buildChat(replies, now), [replies, now]);
  const byId = useMemo(() => new Map(replies.map((item) => [item.replyId, item])), [replies]);

  // Положение сообщений и прокрутка
  const scroll = useRef<Scroller | null>(null);
  const messageY = useRef(new Map<string, number>());
  const chatTop = useRef(0);
  const cardHeight = useRef(220);
  const stick = useRef(true);
  const loaded = useRef(false);
  const view = useRef({ height: 0 });

  const scrollToEnd = useCallback((animated: boolean) => scroll.current?.scrollToEnd({ animated: animated && !reduceMotion }), [reduceMotion]);
  const jumpTo = (replyId: string) => {
    const y = messageY.current.get(replyId);
    if (y === undefined) return;
    stick.current = false;
    scroll.current?.scrollTo({ y: Math.max(0, chatTop.current + y - 90), animated: !reduceMotion });
    setHighlight(replyId);
    setTimeout(() => setHighlight((current) => (current === replyId ? null : current)), 1700);
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    view.current.height = layoutMeasurement.height;
    const distance = contentSize.height - (contentOffset.y + layoutMeasurement.height);
    const bottom = distance < BOTTOM_GAP;
    stick.current = bottom;
    setAtBottom(bottom);
    if (bottom) setNewCount(0);
    setCollapsed(contentOffset.y > cardHeight.current - 24);
  };

  // Плашка с заголовком темы, когда карточка поста уехала вверх
  const bar = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(bar, { toValue: collapsed ? 1 : 0, duration: reduceMotion ? 0 : 180, useNativeDriver: native }).start();
  }, [collapsed, bar, reduceMotion]);

  // Новые сообщения: плавно снизу; если пролистано вверх — счётчик на стрелке
  const known = useRef<Set<string> | null>(null);
  const knownNow = known.current;
  const lastCount = useRef(replies.length);
  useEffect(() => {
    known.current = new Set(replies.map((item) => item.replyId));
    const fresh = replies.length - lastCount.current;
    lastCount.current = replies.length;
    if (fresh > 0 && loaded.current && !stick.current) {
      const newest = replies[replies.length - 1];
      if (newest && !isMe(me, newest.authorId, newest.author)) setNewCount((count) => count + fresh);
    }
  });

  // «Живая» переписка: по очереди «печатают» и присылают сообщения
  const repliesRef = useRef(replies);
  repliesRef.current = replies;
  const live = topic ? isLiveTopic(topic) : false;
  useEffect(() => {
    if (!live) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let index = 0;
    const next = () => {
      const line = LIVE_SCRIPT[index];
      if (!line) return;
      timers.push(
        setTimeout(() => {
          setTyping(line.author);
          timers.push(
            setTimeout(() => {
              setTyping(null);
              const last = repliesRef.current[repliesRef.current.length - 1];
              addReply({ topicId, parentId: line.quoteLast && last ? last.replyId : null, author: line.author, authorId: `u-${line.author}`, authorRole: 'student', text: line.text });
              index += 1;
              next();
            }, 2600),
          );
        }, index === 0 ? 5000 : 9000),
      );
    };
    next();
    return () => timers.forEach(clearTimeout);
  }, [live, topicId]);

  if (!topic) {
    return (
      <Screen>
        <Title>Такой темы нет</Title>
        <Body muted>Возможно, её удалили</Body>
        <Button title="Назад" onPress={back} />
      </Screen>
    );
  }

  const bestReply = topic.bestReplyId ? byId.get(topic.bestReplyId) : undefined;
  const like = () => {
    if (!canReact) return invite.ask();
    toggleForumLike(topic.topicId);
    setLiked(isForumLiked(topic.topicId));
  };
  const send = async (text: string, attachments: Attachment[]) => {
    // TODO backend: загрузка идёт через заглушку uploadAttachment (features/forum/attachments.ts)
    const uploaded = await Promise.all(attachments.map(uploadAttachment));
    addReply({ topicId: topic.topicId, parentId: replyTo?.replyId ?? null, author: profile?.displayName ?? 'Студент', authorId: me.id ?? 'me', authorRole: account.role === 'teacher' ? 'teacher' : 'student', text, ...(uploaded.length > 0 ? { attachments: uploaded } : {}) });
    setReplyTo(null);
    stick.current = true;
    setNewCount(0);
  };
  const startReply = (reply: Reply) => {
    setReplyTo(reply);
    setFocusKey((key) => key + 1);
  };

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.fill}>
        <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={[styles.column, styles.bar]}>
            <BackButton inline onPress={back} />
            <View style={styles.titleBox}>
              <Text accessibilityRole="header" numberOfLines={1} style={[type.headline, { color: colors.textPrimary }]}>
                {categoryLabel(topic.category)}
              </Text>
              <Text numberOfLines={1} style={[type.footnote, { color: colors.textSecondary }]}>
                {participantsLine(topic, replies)}
              </Text>
            </View>
            <View style={styles.barSpace} />
          </View>

          {bestReply ? (
            <Pressable accessibilityRole="button" onPress={() => jumpTo(bestReply.replyId)} style={({ pressed }) => [styles.bestBar, { backgroundColor: colors.fill, opacity: pressed ? 0.7 : 1 }]}>
              <TickIcon color={colors.textPrimary} size={13} />
              <Text style={[type.footnote, styles.bestBarText, { color: colors.textPrimary }]}>Есть лучший ответ →</Text>
            </Pressable>
          ) : null}

          <View style={styles.fill}>
            <ScrollView
              ref={(node) => {
                scroll.current = node as unknown as Scroller | null;
              }}
              style={styles.fill}
              contentContainerStyle={styles.scroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              scrollEventThrottle={16}
              onScroll={onScroll}
              onContentSizeChange={() => {
                if (stick.current) scrollToEnd(loaded.current);
                loaded.current = true;
              }}
            >
              <View style={styles.column}>
                <View onLayout={(event: LayoutChangeEvent) => (cardHeight.current = event.nativeEvent.layout.height)}>
                  <TopicBody topic={topic} now={now} liked={liked} likes={topic.likes + (liked ? 1 : 0)} onLike={like} />
                </View>
                <View onLayout={(event: LayoutChangeEvent) => (chatTop.current = event.nativeEvent.layout.y)}>
                  {chat.length === 0 ? <Text style={[type.body, styles.empty, { color: colors.muted }]}>Пока нет сообщений.{canReact ? ' Напишите первым' : ''}</Text> : null}
                  {chat.map((item) =>
                    item.kind === 'day' ? (
                      <View key={item.key} style={styles.day}>
                        <View style={[styles.dayPill, { backgroundColor: colors.surfaceSecondary }]}>
                          <Text style={[type.footnote, { color: colors.textSecondary }]}>{item.label}</Text>
                        </View>
                      </View>
                    ) : (
                      <View key={item.key} onLayout={(event: LayoutChangeEvent) => messageY.current.set(item.key, event.nativeEvent.layout.y)}>
                        <ChatBubble
                          reply={item.reply}
                          topic={topic}
                          first={item.first}
                          last={item.last}
                          mine={isMe(me, item.reply.authorId, item.reply.author)}
                          quoted={item.reply.parentId ? byId.get(item.reply.parentId) : undefined}
                          canReact={canReact}
                          canMark={topic.isQuestion && isMe(me, topic.authorId, topic.author) && !isMe(me, item.reply.authorId, item.reply.author)}
                          appear={knownNow !== null && !knownNow.has(item.key)}
                          highlighted={highlight === item.key}
                          onReply={startReply}
                          onJump={jumpTo}
                          onMarkBest={(reply) => toggleBestReply(topic.topicId, reply.replyId)}
                          onInvite={invite.ask}
                        />
                      </View>
                    ),
                  )}
                  {typing ? <TypingIndicator name={typing.split(' ')[0] ?? typing} /> : null}
                </View>
              </View>
            </ScrollView>

            {/* Тонкая плашка с заголовком темы: нажатие возвращает к карточке поста */}
            <Animated.View pointerEvents={collapsed ? 'auto' : 'none'} style={[styles.sticky, { opacity: bar, transform: [{ translateY: bar.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) }] }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Развернуть тему: ${topic.title}`}
                onPress={() => scroll.current?.scrollTo({ y: 0, animated: !reduceMotion })}
                style={({ pressed }) => [styles.stickyBar, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
              >
                <Text numberOfLines={1} style={[type.subhead, styles.stickyTitle, { color: colors.textPrimary }]}>
                  {topic.title}
                </Text>
                <View style={styles.chevron}>
                  <BackIcon color={colors.textSecondary} size={16} />
                </View>
              </Pressable>
            </Animated.View>

            {/* Стрелка вниз со счётчиком новых сообщений, если пролистали вверх */}
            {!atBottom ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={newCount > 0 ? `Вниз, новых сообщений: ${newCount}` : 'Вниз'}
                onPress={() => {
                  stick.current = true;
                  setNewCount(0);
                  scrollToEnd(true);
                }}
                style={({ pressed }) => [styles.fab, { backgroundColor: colors.card, borderColor: colors.border, shadowColor: colors.shadow, opacity: pressed ? 0.7 : 1 }]}
              >
                <View style={styles.fabArrow}>
                  <BackIcon color={colors.textPrimary} size={20} />
                </View>
                {newCount > 0 ? (
                  <View style={[styles.fabBadge, { backgroundColor: colors.primary }]}>
                    <Text style={[type.caption, { color: colors.onPrimary }]}>{newCount}</Text>
                  </View>
                ) : null}
              </Pressable>
            ) : null}
          </View>

          <View style={styles.column}>
            {canReact ? (
              <ReplyComposer replyTo={replyTo} onCancelReply={() => setReplyTo(null)} focusKey={focusKey} onSend={(text, attachments) => void send(text, attachments)} />
            ) : (
              <View style={[styles.guest, { borderTopColor: colors.border }]}>
                <Button title="Войти, чтобы ответить" size="compact" onPress={invite.ask} />
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
      {invite.dialog}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52 },
  barSpace: { width: 44 },
  titleBox: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  bestBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 36 },
  bestBarText: { fontWeight: '600' },
  scroll: { flexGrow: 1, paddingBottom: 12 },
  empty: { textAlign: 'center', paddingVertical: 32 },
  day: { alignItems: 'center', paddingTop: 16, paddingBottom: 4 },
  dayPill: { paddingHorizontal: 12, paddingVertical: 3, borderRadius: 10 },
  sticky: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center' },
  stickyBar: { width: '100%', maxWidth: 480, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth },
  stickyTitle: { flex: 1, fontWeight: '600' },
  chevron: { transform: [{ rotate: '-90deg' }] },
  fab: { position: 'absolute', right: 16, bottom: 12, width: 44, height: 44, borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 1, shadowRadius: 10, elevation: 4 },
  fabArrow: { transform: [{ rotate: '-90deg' }] },
  fabBadge: { position: 'absolute', top: -6, right: -4, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  guest: { borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 12 },
});
