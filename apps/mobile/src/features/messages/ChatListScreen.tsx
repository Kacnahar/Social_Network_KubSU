import { useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Animated, FlatList, PanResponder, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { RingAvatar } from './people';
import { BackButton } from '../../ui/BackButton';
import { noOutline } from '../../ui/components';
import { SearchIcon } from '../../ui/icons';
import { RoleLabel } from '../../ui/RoleLabel';
import { type, useColors } from '../../ui/theme';
import { showToast } from '../../ui/toastStore';
import { CHATS, ME, PEOPLE, type Chat } from '../../mocks/messages';
import { PinIcon } from '../forum/ForumIcons';
import { MuteIcon, NewMessageIcon } from './MessageIcons';
import { listTime, previewOf } from './thread';
import { t } from '../../i18n';

const native = Platform.OS !== 'web';
const ACTIONS = 150; // ширина «Без звука» и «Удалить» за свайпом

// Экран «Сообщения» (макет): список чатов на тестовых данных `mocks/messages.ts`; ни запросов к серверу, ни сохранения
export function ChatListScreen() {
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [now] = useState(() => new Date());
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const chats = useMemo(() => {
    const text = query.trim().toLowerCase();
    const found = CHATS.filter((chat) => text === '' || chat.title.toLowerCase().includes(text));
    const lastAt = (chat: Chat) => chat.messages[chat.messages.length - 1]?.at ?? '';
    return [...found].sort((a, b) => Number(b.pinned ?? false) - Number(a.pinned ?? false) || lastAt(b).localeCompare(lastAt(a)));
  }, [query]);

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.fill} edges={['top']}>
        <View style={styles.bar}>
          <BackButton inline onPress={back} />
          <Text accessibilityRole="header" style={[type.headline, styles.title, { color: colors.textPrimary }]}>
            {t('messages.list.title')}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel={t('messages.list.new')} onPress={() => showToast(t('messages.list.newSoon'))} style={({ pressed }) => [styles.new, { opacity: pressed ? 0.4 : 1 }]}>
            <NewMessageIcon color={colors.textPrimary} />
          </Pressable>
        </View>

        <View style={[styles.search, { backgroundColor: colors.fill }]}>
          <SearchIcon color={colors.textSecondary} />
          <TextInput accessibilityLabel={t('messages.list.searchLabel')} value={query} onChangeText={setQuery} placeholder={t('common.search')} placeholderTextColor={colors.muted} style={[type.body, styles.searchInput, noOutline, { color: colors.text }]} />
        </View>

        <FlatList
          data={chats}
          contentContainerStyle={{ paddingBottom: insets.bottom + 8 }}
          keyExtractor={(chat) => chat.id}
          renderItem={({ item }) => <ChatRow chat={item} now={now} onOpen={() => router.push({ pathname: '/messages/[chatId]', params: { chatId: item.id } })} />}
          ItemSeparatorComponent={() => <View style={[styles.separator, { backgroundColor: colors.border }]} />}
          ListEmptyComponent={<Text style={[type.subhead, styles.empty, { color: colors.textSecondary }]}>{t('common.nothingFound')}</Text>}
        />
      </SafeAreaView>
    </View>
  );
}

function ChatRow({ chat, now, onOpen }: { chat: Chat; now: Date; onOpen: () => void }) {
  const colors = useColors();
  const person = chat.personId ? PEOPLE[chat.personId] : undefined;
  const last = chat.messages[chat.messages.length - 1];
  const x = useRef(new Animated.Value(0)).current;
  const open = useRef(false);

  // Свайп влево: открываются «Без звука» и «Удалить» (только вид)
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

  const mineLast = last?.from === ME;
  const author = last && chat.kind === 'group' && !mineLast ? `${PEOPLE[last.from]?.name.split(' ')[0] ?? ''}: ` : mineLast ? t('messages.list.you') : '';

  return (
    <View>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('messages.list.muted')} onPress={() => { close(); showToast(t('messages.list.soon')); }} style={[styles.action, { backgroundColor: colors.surfaceSecondary }]}>
          <MuteIcon color={colors.textPrimary} />
          <Text style={[type.caption, { color: colors.textPrimary }]}>{t('messages.list.muted')}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.delete')} onPress={() => { close(); showToast(t('messages.list.deleteSoon')); }} style={[styles.action, { backgroundColor: colors.danger }]}>
          <Text style={[type.subhead, { color: '#FFFFFF', fontWeight: '700' }]}>{t('common.delete')}</Text>
        </Pressable>
      </View>
      <Animated.View {...pan.panHandlers} style={{ backgroundColor: colors.background, transform: [{ translateX: x }] }}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('messages.list.chat', { title: chat.title })} onPress={() => (open.current ? close() : onOpen())} style={({ pressed }) => [styles.row, { backgroundColor: pressed ? colors.surfaceSecondary : colors.background }]}>
          <View>
            <View style={styles.ring}>
              <RingAvatar personId={chat.personId} name={chat.title} size={person?.story ? 44 : 48} />
            </View>
            {chat.online ? <View style={[styles.online, { backgroundColor: colors.success, borderColor: colors.background }]} /> : null}
          </View>
          <View style={styles.body}>
            <View style={styles.line}>
              <Text numberOfLines={1} style={[type.headline, styles.name, { color: colors.textPrimary }]}>
                {chat.title}
              </Text>
              {person && chat.kind === 'direct' && person.role === 'teacher' ? <RoleLabel role={person.role} displayName={person.name} /> : null}
              {chat.kind === 'group' ? <Text style={[type.caption, { color: colors.textSecondary }]}>{chat.members}</Text> : null}
              <View style={styles.spacer} />
              <Text style={[type.caption, { color: chat.unread > 0 && !chat.muted ? colors.textPrimary : colors.textSecondary }]}>{last ? listTime(last.at, now) : ''}</Text>
            </View>
            <View style={styles.line}>
              <Text numberOfLines={1} style={[type.subhead, styles.preview, { color: colors.textSecondary }]}>
                {chat.typing ? (chat.typingBy ? t('messages.list.typingBy', { name: chat.typingBy }) : t('messages.list.typing')) : `${author}${last ? previewOf(last) : ''}`}
              </Text>
              {chat.muted ? <MuteIcon color={colors.textSecondary} size={16} /> : null}
              {chat.pinned ? <PinIcon color={colors.textSecondary} /> : null}
              {chat.unread > 0 ? (
                <View style={[styles.badge, { backgroundColor: chat.muted ? colors.muted : colors.primary }]}>
                  <Text style={[type.caption, styles.badgeText, { color: colors.onPrimary }]}>{chat.unread}</Text>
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
  actions: { position: 'absolute', right: 0, top: 0, bottom: 0, width: ACTIONS, flexDirection: 'row' },
  action: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
});
