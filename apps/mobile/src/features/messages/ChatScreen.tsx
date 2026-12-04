import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { openProfile, openStories, RingAvatar } from './people';
import { BackButton } from '../../ui/BackButton';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { BlockIcon, DotsIcon, GalleryIcon, SearchIcon, TrashIcon } from '../../ui/icons';
import { RoleLabel } from '../../ui/RoleLabel';
import { type, useColors } from '../../ui/theme';
import { showToast } from '../../ui/toastStore';
import { CHATS, ME, PEOPLE, type Message } from '../../mocks/messages';
import { TypingDots } from './TypingDots';
import { ChatComposer } from './ChatComposer';
import { MessageBubble } from './MessageBubble';
import { MuteIcon } from './MessageIcons';
import { buildThread } from './thread';
import { t } from '../../i18n';

// Экран переписки (макет): сообщения хранятся только в памяти экрана, на сервер ничего не уходит
export function ChatScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const chat = CHATS.find((item) => item.id === chatId);
  const router = useRouter();
  const colors = useColors();
  const [messages, setMessages] = useState<Message[]>(chat?.messages ?? []);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const list = useRef<FlatList>(null);
  const menu = useAnchor();
  const [menuAt, setMenuAt] = useState<Rect | null>(null);
  const [now] = useState(() => new Date());
  const items = useMemo(() => buildThread(messages, now), [messages, now]);
  const byId = useMemo(() => new Map(messages.map((message) => [message.id, message])), [messages]);

  useEffect(() => {
    const timer = setTimeout(() => list.current?.scrollToEnd({ animated: false }), 60);
    return () => clearTimeout(timer);
  }, []);

  if (!chat) return null;
  const person = chat.personId ? PEOPLE[chat.personId] : undefined;
  const group = chat.kind === 'group';
  const back = () => (router.canGoBack() ? router.back() : router.replace('/messages'));
  const status = group ? t('messages.chat.members', { count: chat.members }) : chat.online ? t('messages.chat.online') : (chat.lastSeen ?? '');

  // Имя и статус ведут в профиль (в группе — в «Информацию о группе»); аватарка с кольцом открывает истории, без кольца — профиль
  const openHeaderTitle = () => (group ? router.push({ pathname: '/messages/group', params: { chatId: chat.id } }) : chat.personId ? openProfile(router, chat.personId) : undefined);
  const openHeaderAvatar = () => (group ? openHeaderTitle() : chat.personId ? (person?.story ? openStories(router, chat.personId) : openProfile(router, chat.personId)) : undefined);

  const send = (text: string) => {
    const next: Message = { id: `local-${Date.now()}`, from: ME, at: new Date().toISOString(), text, ...(replyTo ? { replyTo: replyTo.id } : {}) };
    setMessages((current) => [...current, next]);
    setReplyTo(null);
    setTimeout(() => list.current?.scrollToEnd({ animated: true }), 60);
  };
  const react = (message: Message, emoji: string) =>
    setMessages((current) => current.map((item) => (item.id === message.id ? { ...item, reactions: item.reactions?.includes(emoji) ? item.reactions.filter((value) => value !== emoji) : [...(item.reactions ?? []), emoji] } : item)));

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.fill} edges={['top', 'bottom']}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <BackButton inline onPress={back} />
            <RingAvatar personId={chat.personId} name={chat.title} size={34} onPress={openHeaderAvatar} />
            <Pressable accessibilityRole="link" accessibilityLabel={group ? t('messages.chat.groupInfo', { title: chat.title }) : t('messages.chat.profile', { title: chat.title })} onPress={openHeaderTitle} style={({ pressed }) => [styles.titleCol, { opacity: pressed ? 0.6 : 1 }]}>
              <View style={styles.nameLine}>
                <Text numberOfLines={1} style={[type.headline, styles.name, { color: colors.textPrimary }]}>
                  {chat.title}
                </Text>
                {person && chat.kind === 'direct' && person.role === 'teacher' ? <RoleLabel role={person.role} displayName={person.name} /> : null}
                {chat.muted ? <MuteIcon color={colors.textSecondary} size={14} /> : null}
              </View>
              {chat.typing ? (
                // «печатает…» только здесь, под именем, вместо «в сети»; три точки бегут
                <View style={styles.typingLine}>
                  <Text numberOfLines={1} style={[type.footnote, { color: colors.text }]}>
                    {chat.typingBy ? t('messages.chat.typingBy', { name: chat.typingBy }) : t('messages.chat.typing')}
                  </Text>
                  <TypingDots color={colors.text} />
                </View>
              ) : (
                <Text numberOfLines={1} style={[type.footnote, { color: chat.online ? colors.text : colors.muted }]}>
                  {status}
                </Text>
              )}
            </Pressable>
            <View ref={menu.ref} collapsable={false}>
              <Pressable accessibilityRole="button" accessibilityLabel={t('messages.chat.menu')} onPress={() => menu.measure(setMenuAt)} style={({ pressed }) => [styles.more, { opacity: pressed ? 0.4 : 1 }]}>
                <DotsIcon color={colors.textPrimary} />
              </Pressable>
            </View>
          </View>

          <FlatList
            ref={list}
            data={items}
            keyExtractor={(item) => item.key}
            contentContainerStyle={styles.thread}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
            renderItem={({ item }) =>
              item.kind === 'day' ? (
                <View style={styles.day}>
                  <View style={[styles.dayPill, { backgroundColor: colors.surfaceSecondary }]}>
                    <Text style={[type.caption, { color: colors.textSecondary }]}>{item.label}</Text>
                  </View>
                </View>
              ) : (
                <MessageBubble message={item.message} first={item.first} last={item.last} group={group} quoted={item.message.replyTo ? byId.get(item.message.replyTo) : undefined} onReply={setReplyTo} onReact={react} />
              )
            }
          />

          <ChatComposer replyTo={replyTo} onCancelReply={() => setReplyTo(null)} onSend={send} />
        </KeyboardAvoidingView>
      </SafeAreaView>

      <Popover visible={menuAt !== null} anchor={menuAt} onClose={() => setMenuAt(null)}>
        <PopoverItem first title={t('messages.chat.media')} icon={<GalleryIcon color={colors.textPrimary} />} onPress={() => { setMenuAt(null); router.push({ pathname: '/messages/media', params: { chatId: chat.id } }); }} />
        <PopoverItem title={t('messages.chat.search')} icon={<SearchIcon color={colors.textPrimary} />} onPress={() => { setMenuAt(null); showToast(t('messages.list.soon')); }} />
        <PopoverItem title={t('messages.list.muted')} icon={<MuteIcon color={colors.textPrimary} size={20} />} onPress={() => { setMenuAt(null); showToast(t('messages.list.soon')); }} />
        <PopoverItem title={t('messages.chat.clear')} icon={<TrashIcon color={colors.textPrimary} />} onPress={() => { setMenuAt(null); showToast(t('messages.list.soon')); }} />
        <PopoverItem danger title={t('messages.chat.block')} icon={<BlockIcon color={colors.danger} />} onPress={() => { setMenuAt(null); showToast(t('messages.list.soon')); }} />
      </Popover>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 8, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  titleCol: { flex: 1, minWidth: 0 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { flexShrink: 1 },
  typingLine: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  more: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  thread: { paddingVertical: 8 },
  day: { alignItems: 'center', marginVertical: 10 },
  dayPill: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
});
