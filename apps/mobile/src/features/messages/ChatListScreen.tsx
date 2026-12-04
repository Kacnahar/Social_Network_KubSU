import type { Conversation } from '@app/shared';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, FlatList, PanResponder, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { RingAvatar, useStoryRings, type StoryRing } from './people';
import { BackButton } from '../../ui/BackButton';
import { Button, noOutline } from '../../ui/components';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { SearchIcon } from '../../ui/icons';
import { RoleLabel } from '../../ui/RoleLabel';
import { type, useColors } from '../../ui/theme';
import { showToast } from '../../ui/toastStore';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { clearHistory, getConversations, setMuted } from './api';
import { onLiveEvent, refreshUnread, usePresence, useTyping } from './live';
import { MuteIcon, NewMessageIcon } from './MessageIcons';
import { openNewMessage } from './sharePicker';
import { listTime, previewOf } from './thread';
import { t } from '../../i18n';

const native = Platform.OS !== 'web';
const ACTIONS = 150; // ширина «Без звука» и «Удалить» за свайпом

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; conversations: Conversation[]; nextCursor: string | null };

// Экран «Сообщения»: переписки с сервера, новые сверху; обновляется сам по живому соединению
export function ChatListScreen() {
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const fail = useFail();
  const { token } = useSignedIn();
  const rings = useStoryRings();
  const [query, setQuery] = useState('');
  const [now, setNow] = useState(() => new Date());
  const [state, setState] = useState<State>({ status: 'loading' });
  const [loadingMore, setLoadingMore] = useState(false);
  const [deleting, setDeleting] = useState<Conversation | null>(null);
  const [busy, setBusy] = useState(false);
  const run = useRef(0);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const load = useCallback(
    async (quiet: boolean) => {
      const id = ++run.current;
      if (!quiet) setState({ status: 'loading' });
      try {
        const page = await getConversations(token);
        if (id !== run.current) return;
        setNow(new Date());
        setState({ status: 'ready', conversations: page.conversations, nextCursor: page.nextCursor });
      } catch (caught) {
        const message = await fail(caught);
        if (id !== run.current || message === null) return;
        // Тихое обновление не прячет уже показанный список
        setState((current) => (quiet && current.status === 'ready' ? current : { status: 'error', message }));
      }
    },
    [token, fail],
  );

  useFocusEffect(
    useCallback(() => {
      void load(state.status === 'ready');
    }, [load]),
  );

  // Новое сообщение, «прочитано», удаление, переподключение — перечитываем список (не чаще раза в 300 мс)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const off = onLiveEvent((event) => {
      if (event.type === 'typing' || event.type === 'presence' || event.type === 'pong' || event.type === 'unread') return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void load(true), 300);
    });
    return () => {
      off();
      if (timer) clearTimeout(timer);
    };
  }, [load]);

  const loadMore = async () => {
    if (state.status !== 'ready' || !state.nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await getConversations(token, state.nextCursor);
      setState((current) =>
        current.status === 'ready' ? { status: 'ready', conversations: [...current.conversations, ...page.conversations.filter((item) => !current.conversations.some((c) => c.conversationId === item.conversationId))], nextCursor: page.nextCursor } : current,
      );
    } catch {
      // Подгрузка не удалась — попробуем при следующей прокрутке
    } finally {
      setLoadingMore(false);
    }
  };

  const patch = (conversationId: string, change: (item: Conversation) => Conversation | null) =>
    setState((current) =>
      current.status === 'ready' ? { ...current, conversations: current.conversations.map((item) => (item.conversationId === conversationId ? change(item) : item)).filter((item): item is Conversation => item !== null) } : current,
    );

  const toggleMute = async (conversation: Conversation) => {
    const muted = !conversation.muted;
    patch(conversation.conversationId, (item) => ({ ...item, muted }));
    try {
      await setMuted(token, conversation.conversationId, muted);
      showToast(muted ? t('messages.list.mutedOn') : t('messages.list.mutedOff'));
      void refreshUnread();
    } catch (caught) {
      patch(conversation.conversationId, (item) => ({ ...item, muted: !muted }));
      const message = await fail(caught);
      if (message !== null) showToast(message);
    }
  };

  // «Удалить» — очистить переписку у себя: у собеседника всё остаётся
  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await clearHistory(token, deleting.conversationId);
      patch(deleting.conversationId, () => null);
      void refreshUnread();
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null) showToast(message);
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  };

  const chats = useMemo(() => {
    if (state.status !== 'ready') return [];
    const text = query.trim().toLowerCase().replace(/^@/, '');
    return state.conversations.filter((item) => text === '' || item.peer.displayName.toLowerCase().includes(text) || (item.peer.username ?? '').toLowerCase().includes(text));
  }, [state, query]);

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.fill} edges={['top']}>
        <View style={styles.bar}>
          <BackButton inline onPress={back} />
          <Text accessibilityRole="header" style={[type.headline, styles.title, { color: colors.textPrimary }]}>
            {t('messages.list.title')}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel={t('messages.list.new')} onPress={openNewMessage} style={({ pressed }) => [styles.new, { opacity: pressed ? 0.4 : 1 }]}>
            <NewMessageIcon color={colors.textPrimary} />
          </Pressable>
        </View>

        <View style={[styles.search, { backgroundColor: colors.fill }]}>
          <SearchIcon color={colors.textSecondary} />
          <TextInput accessibilityLabel={t('messages.list.searchLabel')} value={query} onChangeText={setQuery} placeholder={t('common.search')} placeholderTextColor={colors.muted} style={[type.body, styles.searchInput, noOutline, { color: colors.text }]} />
        </View>

        {state.status === 'loading' ? (
          <ActivityIndicator style={styles.empty} color={colors.textSecondary} />
        ) : state.status === 'error' ? (
          <View style={styles.errorBox}>
            <Text style={[type.subhead, styles.errorText, { color: colors.textSecondary }]}>{state.message}</Text>
            <Button title={t('common.retry')} variant="secondary" onPress={() => void load(false)} />
          </View>
        ) : (
          <FlatList
            data={chats}
            contentContainerStyle={{ paddingBottom: insets.bottom + 8 }}
            keyExtractor={(chat) => chat.conversationId}
            onEndReached={() => void loadMore()}
            onEndReachedThreshold={0.4}
            renderItem={({ item }) => (
              <ChatRow
                chat={item}
                now={now}
                story={rings.get(item.peer.profileId)}
                onOpen={() => router.push({ pathname: '/messages/[chatId]', params: { chatId: item.conversationId } })}
                onMute={() => void toggleMute(item)}
                onDelete={() => setDeleting(item)}
              />
            )}
            ItemSeparatorComponent={() => <View style={[styles.separator, { backgroundColor: colors.border }]} />}
            ListFooterComponent={loadingMore ? <ActivityIndicator style={styles.more} color={colors.textSecondary} /> : undefined}
            ListEmptyComponent={<Text style={[type.subhead, styles.empty, { color: colors.textSecondary }]}>{query.trim() ? t('common.nothingFound') : t('messages.list.empty')}</Text>}
          />
        )}
      </SafeAreaView>
      <ConfirmDialog
        visible={deleting !== null}
        title={t('messages.list.deleteTitle')}
        message={t('messages.list.deleteMessage', { name: deleting?.peer.displayName ?? '' })}
        confirmTitle={t('common.delete')}
        danger
        loading={busy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleting(null)}
      />
    </View>
  );
}

function ChatRow({ chat, now, story, onOpen, onMute, onDelete }: { chat: Conversation; now: Date; story: StoryRing | undefined; onOpen: () => void; onMute: () => void; onDelete: () => void }) {
  const colors = useColors();
  const peer = chat.peer;
  const last = chat.lastMessage;
  const typing = useTyping(chat.conversationId);
  const presence = usePresence(peer.profileId, peer.lastSeen);
  const x = useRef(new Animated.Value(0)).current;
  const open = useRef(false);

  // Свайп влево: открываются «Без звука» и «Удалить»
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_event, g) => Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_event, g) => x.setValue(Math.max(-ACTIONS - 20, Math.min(0, (open.current ? -ACTIONS : 0) + g.dx))),
      onPanResponderRelease: (_event, g) => {
        const target = (open.current ? -ACTIONS : 0) + g.dx < -ACTIONS / 2 ? -ACTIONS : 0;
        open.current = target !== 0;
        Animated.spring(x, { toValue: target, speed: 24, bounciness: 0, useNativeDriver: native }).start();
      },
    }),
  ).current;
  const close = () => {
    open.current = false;
    Animated.spring(x, { toValue: 0, speed: 24, bounciness: 0, useNativeDriver: native }).start();
  };

  const author = last?.mine ? t('messages.list.you') : '';

  return (
    <View>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel={chat.muted ? t('messages.list.unmute') : t('messages.list.muted')} onPress={() => { close(); onMute(); }} style={[styles.action, { backgroundColor: colors.surfaceSecondary }]}>
          <MuteIcon color={colors.textPrimary} />
          <Text style={[type.caption, { color: colors.textPrimary }]}>{chat.muted ? t('messages.list.unmute') : t('messages.list.muted')}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.delete')} onPress={() => { close(); onDelete(); }} style={[styles.action, { backgroundColor: colors.danger }]}>
          <Text style={[type.subhead, { color: '#FFFFFF', fontWeight: '700' }]}>{t('common.delete')}</Text>
        </Pressable>
      </View>
      <Animated.View {...pan.panHandlers} style={{ backgroundColor: colors.background, transform: [{ translateX: x }] }}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('messages.list.chat', { title: peer.displayName })} onPress={() => (open.current ? close() : onOpen())} style={({ pressed }) => [styles.row, { backgroundColor: pressed ? colors.surfaceSecondary : colors.background }]}>
          <View>
            <View style={styles.ring}>
              <RingAvatar avatarUrl={peer.avatarUrl} name={peer.displayName} size={story ? 44 : 48} story={story} />
            </View>
            {presence?.state === 'online' ? <View style={[styles.online, { backgroundColor: colors.success, borderColor: colors.background }]} /> : null}
          </View>
          <View style={styles.body}>
            <View style={styles.line}>
              <Text numberOfLines={1} style={[type.headline, styles.name, { color: colors.textPrimary }]}>
                {peer.displayName}
              </Text>
              {peer.role === 'teacher' ? <RoleLabel role={peer.role} displayName={peer.displayName} /> : null}
              <View style={styles.spacer} />
              <Text style={[type.caption, { color: chat.unread > 0 && !chat.muted ? colors.textPrimary : colors.textSecondary }]}>{last ? listTime(last.createdAt, now) : ''}</Text>
            </View>
            <View style={styles.line}>
              <Text numberOfLines={1} style={[type.subhead, styles.preview, { color: colors.textSecondary }]}>
                {typing ? t('messages.list.typing') : `${author}${last ? previewOf(last) : ''}`}
              </Text>
              {chat.muted ? <MuteIcon color={colors.textSecondary} size={16} /> : null}
              {chat.unread > 0 ? (
                <View style={[styles.badge, { backgroundColor: chat.muted ? colors.muted : colors.primary }]}>
                  <Text style={[type.caption, styles.badgeText, { color: colors.onPrimary }]}>{chat.unread > 99 ? '99+' : chat.unread}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52, paddingRight: 8 },
  title: { flex: 1, textAlign: 'center' },
  new: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, marginBottom: 8, paddingHorizontal: 12, minHeight: 40, borderRadius: 12, borderCurve: 'continuous' },
  searchInput: { flex: 1, minHeight: 40, paddingVertical: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10 },
  ring: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  online: { position: 'absolute', right: 1, bottom: 1, width: 13, height: 13, borderRadius: 7, borderWidth: 2 },
  body: { flex: 1, minWidth: 0, gap: 3 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { flexShrink: 1 },
  spacer: { flex: 1 },
  preview: { flex: 1 },
  badge: { minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 11, lineHeight: 14, fontWeight: '700' },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 80 },
  empty: { textAlign: 'center', marginTop: 48 },
  more: { paddingVertical: 16 },
  errorBox: { alignItems: 'center', gap: 12, marginTop: 48, paddingHorizontal: 32 },
  errorText: { textAlign: 'center' },
  actions: { position: 'absolute', right: 0, top: 0, bottom: 0, width: ACTIONS, flexDirection: 'row' },
  action: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
});
