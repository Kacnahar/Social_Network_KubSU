import { can } from '@app/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatBubble } from '../../features/forum/ChatBubble';
import { TickIcon } from '../../features/forum/ForumIcons';
import { useGuestInvite } from '../../features/forum/GuestInvite';
import type { Attachment } from '../../features/forum/attachments';
import { ReplyComposer } from '../../features/forum/ReplyComposer';
import { TopicBody } from '../../features/forum/TopicBody';
import { buildChat, participantsLine } from '../../features/forum/chat';
import { LIFETIME_OPTIONS, categoryLabel, isMe, tickMs, timerLine, topicPhase, useNow, type Reply } from '../../features/forum/forum';
import { openForumFile } from '../../features/forum/openFile';
import { useForumActions, useThread } from '../../features/forum/store';
import { useReport } from '../../features/reports/useReport';
import { t } from '../../i18n';
import { useSignedIn } from '../../lib/session';
import { BackButton } from '../../ui/BackButton';
import { Body, Button, LoadingScreen, Screen, Title } from '../../ui/components';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { MoreButton } from '../../ui/MoreButton';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { showToast } from '../../ui/toastStore';
import { BackIcon, FlagIcon, TrashIcon } from '../../ui/icons';
import { type, useColors, useReduceMotion } from '../../ui/theme';

type Scroller = { scrollTo: (options: { y: number; animated?: boolean }) => void; scrollToEnd: (options?: { animated?: boolean }) => void };

const BOTTOM_GAP = 80;
const native = Platform.OS !== 'web';

// Экран темы как чат: сверху карточка поста автора (при прокрутке сворачивается в плашку с заголовком),
// ниже сообщения пузырями — мои справа, чужие слева; ответ-цитата, реакции, лучший ответ.
// Под шапкой — обратный отсчёт до закрытия; закрытая тема только читается: вместо поля ввода «Тема закрыта»
export default function ForumTopicScreen() {
  const router = useRouter();
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  // replyId — сообщение, к которому надо прокрутить (переход из «Мне нравится»)
  const { topicId, replyId: target } = useLocalSearchParams<{ topicId: string; replyId?: string }>();
  const { account, profile, token } = useSignedIn();
  const thread = useThread(topicId);
  const actions = useForumActions();
  const invite = useGuestInvite();
  const report = useReport();
  const topic = thread.topic;
  // «Сейчас» для отсчёта: в последний час обновляется чаще
  const [tick, setTick] = useState(60_000);
  const now = useNow(tick);
  const canReact = can(account.role, 'react');
  const me = useMemo(() => ({ id: profile?.profileId }), [profile?.profileId]);
  const [replyTo, setReplyTo] = useState<Reply | null>(null);
  const [focusKey, setFocusKey] = useState(0);
  // Что собираются удалить: всю тему или одно сообщение
  const [removing, setRemoving] = useState<{ kind: 'topic' } | { kind: 'reply'; reply: Reply } | null>(null);
  const [busy, setBusy] = useState(false);
  const menuAnchor = useAnchor();
  const [menuAt, setMenuAt] = useState<Rect | null>(null);
  // Второе меню — выбор срока продления (открывается от той же кнопки «⋯»)
  const [extendAt, setExtendAt] = useState<Rect | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [atBottom, setAtBottom] = useState(true);
  const [newCount, setNewCount] = useState(0);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/catalog/forum'));

  const replies = thread.replies;
  const chat = useMemo(() => buildChat(replies, now), [replies, now]);
  const byId = useMemo(() => new Map(replies.map((item) => [item.replyId, item])), [replies]);

  const repliesRef = useRef(replies);
  repliesRef.current = replies;

  // Положение сообщений и прокрутка
  const scroll = useRef<Scroller | null>(null);
  const messageY = useRef(new Map<string, number>());
  const chatTop = useRef(0);
  const cardHeight = useRef(220);
  const stick = useRef(!target);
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
      if (newest && !isMe(me, newest.authorId)) setNewCount((count) => count + fresh);
    }
  });

  // Переход к конкретному сообщению: ждём, пока оно появится на экране, прокручиваем и подсвечиваем
  const jump = useRef(jumpTo);
  jump.current = jumpTo;
  const done = useRef(false);
  const ready = thread.status === 'ready';
  useEffect(() => {
    if (!target || !ready || done.current) return;
    if (!repliesRef.current.some((item) => item.replyId === target)) {
      done.current = true;
      showToast(t('catalog.forum.topic.messageDeleted'));
      return;
    }
    // Положения сообщений известны после раскладки
    const timer = setTimeout(() => {
      done.current = true;
      jump.current(target);
    }, 450);
    return () => clearTimeout(timer);
  }, [target, ready]);

  // Срок удаления вышел — перечитываем: сервер ответит «такой темы нет»
  const phase = topic ? topicPhase(topic, now) : 'open';
  const reload = thread.reload;
  useEffect(() => {
    if (phase === 'gone') void reload();
  }, [phase, reload]);
  const nextTick = topic ? tickMs(topic, now) : 60_000;
  useEffect(() => setTick(nextTick), [nextTick]);

  if (!topic && thread.status === 'loading') return <LoadingScreen />;
  if (!topic && thread.status === 'error') {
    return (
      <Screen>
        <Title>{t('catalog.forum.topic.loadFail')}</Title>
        <Body muted>{thread.message}</Body>
        <Button title={t('common.tryAgain')} onPress={() => void thread.reload()} />
        <Button variant="plain" title={t('common.back')} onPress={back} />
      </Screen>
    );
  }

  if (!topic) {
    return (
      <Screen>
        <Title>{t('catalog.forum.topic.none')}</Title>
        <Body muted>{t('catalog.forum.topic.maybeDeleted')}</Body>
        <Button title={t('common.back')} onPress={back} />
      </Screen>
    );
  }

  const bestReply = topic.bestReplyId ? byId.get(topic.bestReplyId) : undefined;
  const closed = phase !== 'open';
  // В закрытой теме лайки, ответы и реакции недоступны — вместо приглашения гостю короткое «Тема закрыта»
  const blockedAction = closed ? () => showToast(t('catalog.forum.timer.closed')) : invite.ask;
  const like = () => {
    if (!canReact || closed) return blockedAction();
    void actions.likeTopic(topic);
  };
  const send = async (text: string, attachments: Attachment[]) => {
    stick.current = true;
    setNewCount(0);
    if (await actions.sendMessage(topic.topicId, text, replyTo?.replyId ?? null, attachments)) setReplyTo(null);
  };
  const openFile = (item: Attachment) => {
    if (item.fileId) void openForumFile(token, item.fileId, item.name);
  };
  const remove = async () => {
    if (!removing) return;
    setBusy(true);
    const ok = removing.kind === 'topic' ? await actions.removeTopic(topic.topicId) : await actions.removeMessage(topic.topicId, removing.reply.replyId);
    setBusy(false);
    setRemoving(null);
    if (ok && removing.kind === 'topic') back();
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
            {topic.canDelete || topic.canExtend || !isMe(me, topic.authorId) ? <MoreButton label={t('catalog.forum.topic.actions')} anchorRef={menuAnchor.ref} onPress={() => menuAnchor.measure(setMenuAt)} /> : <View style={styles.barSpace} />}
          </View>

          {/* Обратный отсчёт: «Закроется через 2 д 5 ч» или «Тема закрыта · удалится через …» */}
          <View accessibilityRole="text" style={[styles.timer, { borderBottomColor: colors.border }]}>
            <Text numberOfLines={1} style={[type.footnote, closed && styles.timerClosed, { color: closed ? colors.textPrimary : colors.textSecondary }]}>
              {timerLine(topic, now)}
            </Text>
          </View>

          {bestReply ? (
            <Pressable accessibilityRole="button" onPress={() => jumpTo(bestReply.replyId)} style={({ pressed }) => [styles.bestBar, { backgroundColor: colors.fill, opacity: pressed ? 0.7 : 1 }]}>
              <TickIcon color={colors.textPrimary} size={13} />
              <Text style={[type.footnote, styles.bestBarText, { color: colors.textPrimary }]}>{t('catalog.forum.topic.hasBest')}</Text>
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
                  <TopicBody topic={topic} now={now} liked={Boolean(topic.likedByMe)} likes={topic.likes} onLike={like} />
                </View>
                <View onLayout={(event: LayoutChangeEvent) => (chatTop.current = event.nativeEvent.layout.y)}>
                  {chat.length === 0 ? <Text style={[type.body, styles.empty, { color: colors.muted }]}>{canReact ? t('catalog.forum.topic.noMessagesWrite') : t('catalog.forum.topic.noMessages')}</Text> : null}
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
                          mine={isMe(me, item.reply.authorId)}
                          quoted={item.reply.parentId ? byId.get(item.reply.parentId) : undefined}
                          canReact={canReact && !closed}
                          canMark={!closed && topic.isQuestion && isMe(me, topic.authorId) && !isMe(me, item.reply.authorId)}
                          appear={knownNow !== null && !knownNow.has(item.key)}
                          highlighted={highlight === item.key}
                          onReply={startReply}
                          onJump={jumpTo}
                          onMarkBest={(reply) => void actions.markBest(topic.topicId, topic.bestReplyId === reply.replyId ? null : reply.replyId)}
                          onLike={(reply) => void actions.likeMessage(reply)}
                          onDelete={(reply) => setRemoving({ kind: 'reply', reply })}
                          onReport={(reply) => (canReact ? report.open({ kind: 'forumMessage', id: reply.replyId }) : invite.ask())}
                          onInvite={blockedAction}
                          onOpenFile={openFile}
                        />
                      </View>
                    ),
                  )}
                </View>
              </View>
            </ScrollView>

            {/* Тонкая плашка с заголовком темы: нажатие возвращает к карточке поста */}
            <Animated.View pointerEvents={collapsed ? 'auto' : 'none'} style={[styles.sticky, { opacity: bar, transform: [{ translateY: bar.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) }] }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('catalog.forum.topic.expand', { title: topic.title })}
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
                accessibilityLabel={newCount > 0 ? t('catalog.forum.topic.downNew', { count: newCount }) : t('catalog.forum.topic.down')}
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
            {closed ? (
              <View style={[styles.guest, styles.closedBox, { borderTopColor: colors.border }]}>
                <Text style={[type.subhead, styles.timerClosed, { color: colors.textPrimary }]}>{t('catalog.forum.timer.closed')}</Text>
                <Text style={[type.footnote, { color: colors.textSecondary }]}>{t('catalog.forum.timer.closedHint')}</Text>
              </View>
            ) : canReact ? (
              <ReplyComposer replyTo={replyTo} onCancelReply={() => setReplyTo(null)} focusKey={focusKey} onSend={(text, attachments) => void send(text, attachments)} />
            ) : (
              <View style={[styles.guest, { borderTopColor: colors.border }]}>
                <Button title={t('catalog.forum.topic.signInToReply')} size="compact" onPress={invite.ask} />
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
      {invite.dialog}
      {report.dialog}
      <Popover visible={menuAt !== null} anchor={menuAt} onClose={() => setMenuAt(null)}>
        {topic.canExtend ? (
          <PopoverItem
            first
            title={t('catalog.forum.timer.extend')}
            onPress={() => {
              const at = menuAt;
              setMenuAt(null);
              setExtendAt(at);
            }}
          />
        ) : null}
        {!isMe(me, topic.authorId) ? (
          <PopoverItem
            first={!topic.canExtend}
            danger
            title={t('common.report')}
            icon={<FlagIcon color={colors.danger} />}
            onPress={() => {
              setMenuAt(null);
              if (canReact) report.open({ kind: 'forumTopic', id: topic.topicId });
              else invite.ask();
            }}
          />
        ) : null}
        {topic.canDelete ? <PopoverItem
          first={!topic.canExtend && isMe(me, topic.authorId)}
          danger
          title={t('catalog.forum.topic.deleteTopic')}
          icon={<TrashIcon color={colors.danger} />}
          onPress={() => {
            setMenuAt(null);
            setRemoving({ kind: 'topic' });
          }}
        /> : null}
      </Popover>
      {/* Продлить: ещё на выбранный срок (от момента закрытия, не дальше 30 дней от сегодня) */}
      <Popover visible={extendAt !== null} anchor={extendAt} onClose={() => setExtendAt(null)}>
        {LIFETIME_OPTIONS.map((option, index) => (
          <PopoverItem
            key={option.value}
            first={index === 0}
            title={t('catalog.forum.timer.extendBy', { time: option.label })}
            onPress={() => {
              setExtendAt(null);
              void actions.extendTopic(topic.topicId, option.value).then((ok) => ok && showToast(t('catalog.forum.timer.extended')));
            }}
          />
        ))}
      </Popover>
      <ConfirmDialog
        visible={removing !== null}
        title={removing?.kind === 'topic' ? t('catalog.forum.topic.deleteTopicQ') : t('catalog.forum.topic.deleteMessageQ')}
        message={removing?.kind === 'topic' ? t('catalog.forum.topic.deleteTopicInfo') : t('catalog.forum.topic.cannotUndo')}
        confirmTitle={t('common.delete')}
        danger
        loading={busy}
        onConfirm={() => void remove()}
        onCancel={() => setRemoving(null)}
      />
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
  closedBox: { alignItems: 'center', gap: 2, paddingVertical: 14 },
  timer: { alignItems: 'center', justifyContent: 'center', minHeight: 30, paddingHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth },
  timerClosed: { fontWeight: '600' },
});
