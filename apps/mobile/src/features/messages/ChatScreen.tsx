import type { CannotWriteReason, Conversation, DirectMessage, MessageAttachment, SendMessageRequest } from '@app/shared';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { openProfile, openStories, RingAvatar, useStoryRings } from './people';
import { uploadMedia } from '../../lib/api';
import { checkPhoto, readPhoto } from '../../lib/photo';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { lastSeenLabel } from '../../ui/lastSeen';
import { BackButton } from '../../ui/BackButton';
import { Checkbox } from '../../ui/Checkbox';
import { Button, noOutline } from '../../ui/components';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { BlockIcon, CloseIcon, DotsIcon, GalleryIcon, SearchIcon, TrashIcon } from '../../ui/icons';
import { RoleLabel } from '../../ui/RoleLabel';
import { rounded, type, useColors } from '../../ui/theme';
import { showToast } from '../../ui/toastStore';
import { PhotoViewer } from '../ads/detail/AdGallery';
import { useBlockAction } from '../blocks/useBlockAction';
import { clearHistory, deleteMessage, editMessage, getConversation, getMessages, getMessagesUntil, markRead, reactToMessage, sendMessage, setMuted, uploadFile } from './api';
import { photoUri } from './BubbleParts';
import { onLiveEvent, refreshUnread, sendTyping, setOpenConversation, useGifPicking, usePresence, useTyping } from './live';
import { openMessageFile } from './openFile';
import { openForward } from './sharePicker';
import { AdContextBanner } from './AdShareParts';
import { adTypeOf, cardPrice } from '../ads/ads';
import { useAd } from '../ads/store';
import { TypingDots } from './TypingDots';
import { ChatComposer, type Draft, type DraftAttachment } from './ChatComposer';
import { MessageBubble } from './MessageBubble';
import { ChevronDownIcon, ChevronUpIcon, MuteIcon } from './MessageIcons';
import { useChatSearch } from './chatSearch';
import { buildThread, messageKey, newClientId, type ChatMessage } from './thread';
import { t } from '../../i18n';

const CANNOT_WRITE_TEXT: Record<CannotWriteReason, string> = {
  blocked: 'messages.chat.cannotBlocked',
  friends_only: 'messages.chat.cannotFriendsOnly',
  nobody: 'messages.chat.cannotNobody',
  guest: 'messages.chat.cannotGuest',
};

// Что нужно для повторной отправки: тело запроса и ещё не загруженные вложения
type Outgoing = { body: Omit<SendMessageRequest, 'attachments'>; files: DraftAttachment[]; uploaded: Map<string, { kind: 'photo' | 'file'; id: string; name?: string }> };

type Load = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready' };

// Новое сообщение встаёт на место «оптимистичного» с той же меткой или добавляется
function merge(list: readonly ChatMessage[], incoming: DirectMessage): ChatMessage[] {
  const index = list.findIndex((item) => item.messageId === incoming.messageId || (incoming.clientId !== null && item.clientId === incoming.clientId && item.mine === incoming.mine));
  if (index === -1) return [...list, incoming];
  const next = [...list];
  next[index] = incoming;
  return next;
}

// Экран переписки: история с сервера (подгрузка старых при прокрутке вверх), отправка сразу на экран,
// «печатает…» и «в сети» в шапке, «прочитано» — двумя галочками
export function ChatScreen() {
  // adId — пришли со страницы объявления («Написать»): над полем плашка «По объявлению», карточка уйдёт с первым сообщением
  const { chatId, adId } = useLocalSearchParams<{ chatId: string; adId?: string }>();
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  // Пока клавиатура открыта, нижний отступ жеста не нужен: полосу закрывает она
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboardOpen(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboardOpen(false));
    return () => { show.remove(); hide.remove(); };
  }, []);
  const fail = useFail();
  const { token } = useSignedIn();
  const rings = useStoryRings();
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [load, setLoad] = useState<Load>({ status: 'loading' });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [olderCursor, setOlderCursor] = useState<string | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [editing, setEditing] = useState<ChatMessage | null>(null);
  const [deleting, setDeleting] = useState<ChatMessage | null>(null);
  const [deleteForAll, setDeleteForAll] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [viewer, setViewer] = useState<{ photos: string[]; index: number } | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const list = useRef<FlatList>(null);
  const atBottom = useRef(true);
  const outgoing = useRef(new Map<string, Outgoing>());
  const { ad: aboutAd } = useAd(adId);
  const [adDropped, setAdDropped] = useState(false);
  const lastReadSent = useRef<string | null>(null);
  const menu = useAnchor();
  const [menuAt, setMenuAt] = useState<Rect | null>(null);
  const [now, setNow] = useState(() => new Date());
  const typing = useTyping(chatId ?? null);
  // Пока у меня открыт выбор GIF, собеседник видит «выбирает GIF…»
  const [gifPicking, setGifPicking] = useState(false);
  useGifPicking(chatId ?? null, gifPicking);
  const peer = conversation?.peer ?? null;
  const presence = usePresence(peer?.profileId ?? null, peer?.lastSeen ?? null);
  const items = useMemo(() => buildThread(messages, now), [messages, now]);
  // Поиск по переписке: поле в шапке, «3 из 12» и стрелки внизу вместо строки ввода
  const search = useChatSearch(token, chatId ?? null, fail);
  // Найденное сообщение догружается с сервера — прокрутим к нему, когда оно появится в списке
  const pendingJump = useRef<string | null>(null);
  // Куда прокручиваем сейчас (номер строки ищется в момент прокрутки: список мог вырасти) и сколько раз пробовали
  const scrollTarget = useRef<{ id: string; tries: number } | null>(null);
  // Пока идёт прыжок к сообщению, обычная подгрузка старых не срабатывает (иначе сдвинет чат)
  const jumpingUntil = useRef(0);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const block = useBlockAction(() => void reloadConversation());

  const back = () => (router.canGoBack() ? router.back() : router.replace('/messages'));
  const scrollToEnd = (animated: boolean) => setTimeout(() => list.current?.scrollToEnd({ animated }), 60);

  const reloadConversation = useCallback(async () => {
    if (!chatId) return;
    try {
      setConversation(await getConversation(token, chatId));
    } catch {
      // Шапка останется прежней; ошибку покажет загрузка истории
    }
  }, [chatId, token]);

  const loadAll = useCallback(
    async (quiet: boolean) => {
      if (!chatId) return;
      if (!quiet) setLoad({ status: 'loading' });
      try {
        const [conv, page] = await Promise.all([getConversation(token, chatId), getMessages(token, chatId)]);
        setConversation(conv);
        // Ещё не ушедшие сообщения остаются на экране
        setMessages((current) => page.messages.reduce<ChatMessage[]>((acc, message) => merge(acc, message), current.filter((item) => item.pending || item.failed)));
        setOlderCursor(page.nextCursor);
        setNow(new Date());
        setLoad({ status: 'ready' });
        if (!quiet) scrollToEnd(false);
      } catch (caught) {
        const message = await fail(caught);
        if (message !== null && !quiet) setLoad({ status: 'error', message });
      }
    },
    [chatId, token, fail],
  );

  useEffect(() => {
    void loadAll(false);
  }, [loadAll]);

  // Пока экран открыт, push об этой переписке не приходит
  useFocusEffect(
    useCallback(() => {
      if (!chatId) return;
      setOpenConversation(chatId);
      return () => setOpenConversation(null);
    }, [chatId]),
  );

  // События живого соединения
  useEffect(() => {
    return onLiveEvent((event) => {
      if (event.type === 'ready') return void loadAll(true);
      if (event.type === 'message' && event.message.conversationId === chatId) {
        setMessages((current) => merge(current, event.message));
        if (atBottom.current || event.message.mine) scrollToEnd(true);
      }
      if (event.type === 'message_updated' && event.message.conversationId === chatId) setMessages((current) => current.map((item) => (item.messageId === event.message.messageId ? event.message : item)));
      if (event.type === 'message_deleted' && event.conversationId === chatId) setMessages((current) => current.filter((item) => item.messageId !== event.messageId));
      if (event.type === 'read' && event.conversationId === chatId) setMessages((current) => current.map((item) => (item.mine && !item.read && !item.pending && item.createdAt <= event.readAt ? { ...item, read: true } : item)));
      if (event.type === 'conversation' && event.conversationId === chatId) void loadAll(true);
    });
  }, [chatId, loadAll]);

  // Последнее чужое сообщение на экране — отмечаем прочитанным
  const lastTheirs = useMemo(() => [...messages].reverse().find((item) => !item.mine && !item.pending), [messages]);
  useEffect(() => {
    if (!chatId || !lastTheirs || lastReadSent.current === lastTheirs.messageId) return;
    lastReadSent.current = lastTheirs.messageId;
    markRead(token, chatId, lastTheirs.messageId)
      .then(() => refreshUnread())
      .catch(() => {
        lastReadSent.current = null;
      });
  }, [chatId, lastTheirs, token]);

  const loadOlder = async () => {
    if (!chatId || !olderCursor || loadingOlder || pendingJump.current || Date.now() < jumpingUntil.current) return;
    setLoadingOlder(true);
    try {
      const page = await getMessages(token, chatId, olderCursor);
      setMessages((current) => [...page.messages.filter((item) => !current.some((c) => c.messageId === item.messageId)), ...current]);
      setOlderCursor(page.nextCursor);
    } catch {
      // Попробуем при следующей прокрутке вверх
    } finally {
      setLoadingOlder(false);
    }
  };

  // ---------- Отправка ----------

  const deliver = async (clientId: string) => {
    const job = outgoing.current.get(clientId);
    if (!job || !chatId) return;
    setMessages((current) => current.map((item) => (item.clientId === clientId ? { ...item, pending: true, failed: false } : item)));
    try {
      // Вложения загружаем по одному; уже загруженные при повторе не грузим заново
      for (const file of job.files) {
        if (job.uploaded.has(file.id)) continue;
        if (file.kind === 'image') {
          const blob = await readPhoto(file.uri);
          const problem = checkPhoto(blob);
          if (problem) throw new Error(problem);
          const done = await uploadMedia(token, 'message', blob);
          job.uploaded.set(file.id, { kind: 'photo', id: done.mediaId });
        } else {
          const blob = await (await fetch(file.uri)).blob();
          const done = await uploadFile(token, blob, file.name, file.mime);
          job.uploaded.set(file.id, { kind: 'file', id: done.fileId, name: file.name });
        }
      }
      const attachments = job.files.map((file) => job.uploaded.get(file.id)).filter((item): item is NonNullable<typeof item> => item !== undefined);
      const saved = await sendMessage(token, chatId, { ...job.body, ...(attachments.length > 0 ? { attachments } : {}) });
      outgoing.current.delete(clientId);
      setMessages((current) => merge(current, saved));
    } catch (caught) {
      setMessages((current) => current.map((item) => (item.clientId === clientId ? { ...item, pending: false, failed: true } : item)));
      const message = await fail(caught);
      if (message !== null) showToast(message);
      // Написать больше нельзя (блокировка, «только друзья») — обновим шапку и строку ввода
      void reloadConversation();
    }
  };

  // Карточку не повторяем: если последняя карточка объявления в переписке — это же объявление, плашки нет
  const lastAdCard = [...messages].reverse().find((message) => message.share?.type === 'ad')?.share?.id ?? null;
  const attachAd = aboutAd && adId && !adDropped && !aboutAd.mine && load.status === 'ready' && lastAdCard !== adId ? aboutAd : null;

  const send = (draft: Draft) => {
    if (!chatId || !conversation) return;
    const clientId = newClientId();
    // С GIF карточку отправить нельзя (одно из двух) — тогда она уйдёт со следующим сообщением
    const withAd = attachAd && !draft.gif ? attachAd : null;
    const body: Outgoing['body'] = {
      clientId,
      ...(draft.text ? { text: draft.text } : {}),
      ...(replyTo ? { replyToId: replyTo.messageId } : {}),
      ...(draft.gif ? { gif: { id: draft.gif.id, title: draft.gif.title.slice(0, 140), url: draft.gif.url, previewUrl: draft.gif.previewUrl, width: draft.gif.width, height: draft.gif.height } } : {}),
      ...(withAd ? { share: { type: 'ad' as const, id: withAd.adId } } : {}),
    };
    outgoing.current.set(clientId, { body, files: draft.attachments, uploaded: new Map() });
    const localAttachments: MessageAttachment[] = draft.attachments.map((file) =>
      file.kind === 'image' ? { kind: 'photo', mediaId: file.id, url: file.uri, width: 1, height: 1 } : { kind: 'file', fileId: file.id, name: file.name, size: file.size, mime: file.mime },
    );
    const optimistic: ChatMessage = {
      messageId: clientId,
      conversationId: chatId,
      clientId,
      senderProfileId: '',
      mine: true,
      text: draft.text || null,
      attachments: localAttachments,
      gif: body.gif ?? null,
      share: withAd ? { type: 'ad', id: withAd.adId, available: true, adType: adTypeOf(withAd), title: withAd.title, price: withAd.price, photoUrl: withAd.photos[0] ?? null } : null,
      replyTo: replyTo ? { messageId: replyTo.messageId, mine: replyTo.mine, senderName: replyTo.mine ? '' : conversation.peer.displayName, text: replyTo.text, kind: replyTo.text ? 'text' : replyTo.attachments.length > 0 ? 'photo' : replyTo.gif ? 'gif' : 'share' } : null,
      forwardedFrom: null,
      reactions: [],
      read: false,
      editedAt: null,
      createdAt: new Date().toISOString(),
      pending: true,
    };
    setMessages((current) => [...current, optimistic]);
    setReplyTo(null);
    scrollToEnd(true);
    void deliver(clientId);
  };

  const retry = (message: ChatMessage) => {
    if (message.clientId) void deliver(message.clientId);
  };

  const saveEdit = async (text: string) => {
    const target = editing;
    setEditing(null);
    if (!target) return;
    try {
      const saved = await editMessage(token, target.messageId, text);
      setMessages((current) => current.map((item) => (item.messageId === saved.messageId ? saved : item)));
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null) showToast(message);
    }
  };

  const react = async (message: ChatMessage, emoji: string | null) => {
    if (message.pending || message.failed) return;
    try {
      const saved = await reactToMessage(token, message.messageId, emoji);
      setMessages((current) => current.map((item) => (item.messageId === saved.messageId ? saved : item)));
    } catch (caught) {
      const text = await fail(caught);
      if (text !== null) showToast(text);
    }
  };

  const askDelete = (message: ChatMessage) => {
    // Не ушедшее удаляем сразу: на сервере его нет
    if (message.failed) {
      if (message.clientId) outgoing.current.delete(message.clientId);
      setMessages((current) => current.filter((item) => messageKey(item) !== messageKey(message)));
      return;
    }
    setDeleteForAll(true);
    setDeleting(message);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    const forAll = deleting.mine && deleteForAll;
    try {
      await deleteMessage(token, deleting.messageId, forAll);
      setMessages((current) => current.filter((item) => item.messageId !== deleting.messageId));
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null) showToast(message);
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  };

  const confirmClear = async () => {
    if (!chatId) return;
    setBusy(true);
    try {
      await clearHistory(token, chatId);
      setMessages([]);
      setOlderCursor(null);
      void refreshUnread();
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null) showToast(message);
    } finally {
      setBusy(false);
      setClearing(false);
    }
  };

  const toggleMute = async () => {
    if (!conversation || !chatId) return;
    const muted = !conversation.muted;
    setConversation({ ...conversation, muted });
    try {
      await setMuted(token, chatId, muted);
      showToast(muted ? t('messages.list.mutedOn') : t('messages.list.mutedOff'));
      void refreshUnread();
    } catch (caught) {
      setConversation({ ...conversation, muted: !muted });
      const message = await fail(caught);
      if (message !== null) showToast(message);
    }
  };

  const openQuote = (messageId: string) => {
    if (!scrollToMessage(messageId)) return showToast(t('messages.chat.quoteMissing'));
    setHighlight(messageId);
    setTimeout(() => setHighlight((current) => (current === messageId ? null : current)), 1500);
  };

  // Прокрутить к сообщению (найденному или цитате); false — его нет среди загруженных
  const indexOfMessage = (messageId: string) => itemsRef.current.findIndex((item) => item.kind === 'msg' && item.message.messageId === messageId);
  const scrollNow = (messageId: string) => {
    const index = indexOfMessage(messageId);
    if (index !== -1) list.current?.scrollToIndex({ index, animated: true, viewPosition: 0.5 });
  };
  function scrollToMessage(messageId: string): boolean {
    if (indexOfMessage(messageId) === -1) return false;
    scrollTarget.current = { id: messageId, tries: 0 };
    jumpingUntil.current = Date.now() + 1500;
    setTimeout(() => scrollNow(messageId), 60);
    return true;
  }
  const currentMatch = search.current?.messageId ?? null;
  useEffect(() => {
    if (!currentMatch || !chatId) return;
    if (scrollToMessage(currentMatch)) return;
    if (!olderCursor) return showToast(t('messages.chat.quoteMissing'));
    pendingJump.current = currentMatch;
    // Догружаем всё до найденного и ещё одну страницу постарше — чтобы оно не стояло у самого края списка
    getMessagesUntil(token, chatId, olderCursor, currentMatch)
      .then(async (page) => {
        const more = page.nextCursor ? await getMessages(token, chatId, page.nextCursor).catch(() => null) : null;
        const loaded = [...(more?.messages ?? []), ...page.messages];
        setMessages((current) => [...loaded.filter((item) => !current.some((c) => c.messageId === item.messageId)), ...current]);
        setOlderCursor(more ? more.nextCursor : page.nextCursor);
      })
      .catch(async (caught: unknown) => {
        pendingJump.current = null;
        const message = await fail(caught);
        if (message !== null) showToast(message);
      });
    // Только при смене найденного сообщения
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMatch]);
  useEffect(() => {
    if (pendingJump.current && scrollToMessage(pendingJump.current)) pendingJump.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const openSearch = () => {
    setReplyTo(null);
    setEditing(null);
    search.start();
  };

  const openPhoto = (message: ChatMessage, index: number) => {
    const photos = message.attachments.filter((item) => item.kind === 'photo').map((item) => photoUri(item.url));
    setViewer({ photos, index });
  };

  if (load.status === 'loading' && !conversation) {
    return (
      <View style={[styles.fill, styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.muted} />
      </View>
    );
  }
  if (!conversation || !peer) {
    return (
      <View style={[styles.fill, { backgroundColor: colors.background }]}>
        <SafeAreaView style={styles.fill} edges={['top']}>
          <BackButton onPress={back} />
          <View style={styles.errorBox}>
            <Text style={[type.subhead, styles.centerText, { color: colors.muted }]}>{load.status === 'error' ? load.message : t('errors.messages.notFound')}</Text>
            <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={() => void loadAll(false)} />
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const story = rings.get(peer.profileId);
  const online = presence?.state === 'online';
  const status = presence ? lastSeenLabel(presence, now) : '';
  // Имя и статус ведут в профиль; аватарка с кольцом открывает истории, без кольца — профиль
  const openHeaderTitle = () => openProfile(router, peer.profileId);
  const openHeaderAvatar = () => (story ? openStories(router, peer.profileId) : openProfile(router, peer.profileId));

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.fill} edges={['top']}>
        <KeyboardAvoidingView behavior="padding" style={[styles.fill, { paddingBottom: keyboardOpen ? 0 : insets.bottom }]}>
          {search.open ? (
            <View style={[styles.header, styles.searchHeader, { borderBottomColor: colors.border }]}>
              <View style={[styles.searchBox, { backgroundColor: colors.fill }]}>
                <SearchIcon color={colors.muted} />
                <TextInput
                  autoFocus
                  accessibilityLabel={t('messages.chat.searchLabel')}
                  value={search.query}
                  onChangeText={search.setQuery}
                  placeholder={t('messages.chat.searchPlaceholder')}
                  placeholderTextColor={colors.muted}
                  returnKeyType="search"
                  onSubmitEditing={search.older}
                  style={[type.body, styles.searchInput, noOutline, { color: colors.text }]}
                />
                {search.query ? (
                  <Pressable accessibilityRole="button" accessibilityLabel={t('messages.chat.searchClear')} hitSlop={6} onPress={() => search.setQuery('')} style={({ pressed }) => [styles.searchClear, { opacity: pressed ? 0.4 : 1 }]}>
                    <CloseIcon color={colors.muted} size={16} />
                  </Pressable>
                ) : null}
              </View>
              <Pressable accessibilityRole="button" onPress={search.close} hitSlop={8} style={({ pressed }) => [styles.searchCancel, { opacity: pressed ? 0.4 : 1 }]}>
                <Text style={[type.body, { color: colors.text }]}>{t('common.cancel')}</Text>
              </Pressable>
            </View>
          ) : (
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <BackButton inline onPress={back} />
            <RingAvatar avatarUrl={peer.avatarUrl} name={peer.displayName} size={34} story={story} onPress={openHeaderAvatar} />
            <Pressable accessibilityRole="link" accessibilityLabel={t('messages.chat.profile', { title: peer.displayName })} onPress={openHeaderTitle} style={({ pressed }) => [styles.titleCol, { opacity: pressed ? 0.6 : 1 }]}>
              <View style={styles.nameLine}>
                <Text numberOfLines={1} style={[type.headline, styles.name, { color: colors.text }]}>
                  {peer.displayName}
                </Text>
                {peer.role === 'teacher' ? <RoleLabel role={peer.role} displayName={peer.displayName} /> : null}
                {conversation.muted ? <MuteIcon color={colors.muted} size={14} /> : null}
              </View>
              {typing ? (
                // «печатает…» или «выбирает GIF…» только здесь, под именем, вместо «в сети»; три точки бегут
                <View style={styles.typingLine}>
                  <Text numberOfLines={1} style={[type.footnote, { color: colors.text }]}>
                    {typing === 'gif' ? t('messages.chat.typingGif') : t('messages.chat.typing')}
                  </Text>
                  <TypingDots color={colors.text} />
                </View>
              ) : (
                <Text numberOfLines={1} style={[type.footnote, { color: online ? colors.text : colors.muted }]}>
                  {status}
                </Text>
              )}
            </Pressable>
            <View ref={menu.ref} collapsable={false}>
              <Pressable accessibilityRole="button" accessibilityLabel={t('messages.chat.menu')} onPress={() => menu.measure(setMenuAt)} style={({ pressed }) => [styles.more, { opacity: pressed ? 0.4 : 1 }]}>
                <DotsIcon color={colors.text} />
              </Pressable>
            </View>
          </View>
          )}

          <FlatList
            ref={list}
            data={items}
            keyExtractor={(item) => item.key}
            contentContainerStyle={[styles.thread, items.length === 0 && styles.threadEmpty]}
            keyboardShouldPersistTaps="handled"
            onScroll={(event) => {
              const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
              atBottom.current = contentOffset.y + layoutMeasurement.height >= contentSize.height - 80;
              if (contentOffset.y < 120) void loadOlder();
            }}
            scrollEventThrottle={100}
            extraData={[highlight, search.highlight, currentMatch]}
            // Строка ещё не отрисована (высоты разные): прыгаем примерно туда и пробуем ещё раз
            onScrollToIndexFailed={(info) => {
              list.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: false });
              const target = scrollTarget.current;
              if (!target || target.tries >= 3) return;
              target.tries += 1;
              jumpingUntil.current = Date.now() + 1500;
              setTimeout(() => scrollNow(target.id), 150);
            }}
            ListHeaderComponent={loadingOlder ? <ActivityIndicator style={styles.older} color={colors.muted} /> : undefined}
            ListEmptyComponent={<Text style={[type.subhead, styles.centerText, { color: colors.muted }]}>{t('messages.chat.empty')}</Text>}
            renderItem={({ item }) =>
              item.kind === 'day' ? (
                <View style={styles.day}>
                  <View style={[styles.dayPill, { backgroundColor: colors.surfaceSecondary }]}>
                    <Text style={[type.caption, { color: colors.muted }]}>{item.label}</Text>
                  </View>
                </View>
              ) : (
                <MessageBubble
                  message={item.message}
                  first={item.first}
                  last={item.last}
                  highlighted={highlight === item.message.messageId || (search.open && currentMatch === item.message.messageId)}
                  searchQuery={search.open ? search.highlight : ''}
                  onReply={(message) => {
                    if (message.pending || message.failed) return;
                    setEditing(null);
                    setReplyTo(message);
                  }}
                  onReact={(message, emoji) => void react(message, emoji)}
                  onForward={(message) => (message.pending || message.failed ? undefined : openForward(message.messageId))}
                  onEdit={(message) => {
                    setReplyTo(null);
                    setEditing(message);
                  }}
                  onDelete={askDelete}
                  onRetry={retry}
                  onOpenPhoto={openPhoto}
                  onOpenFile={(fileId, name) => void openMessageFile(token, fileId, name)}
                  onOpenQuote={openQuote}
                />
              )
            }
          />

          {search.open ? (
            <View style={[styles.searchBar, { borderTopColor: colors.border }]}>
              <View style={styles.searchStatus}>
                {search.state.status === 'loading' ? (
                  <ActivityIndicator color={colors.muted} />
                ) : (
                  <Text numberOfLines={1} style={[type.subhead, { color: search.state.status === 'ready' && search.state.total > 0 ? colors.text : colors.muted }]}>
                    {search.state.status === 'error'
                      ? search.state.message
                      : search.state.status === 'ready'
                        ? search.state.total > 0
                          ? t('messages.chat.searchCount', { current: search.index + 1, total: search.state.total })
                          : t('common.nothingFound')
                        : ''}
                  </Text>
                )}
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={t('messages.chat.searchOlder')} disabled={!search.canOlder} onPress={search.older} style={({ pressed }) => [styles.searchArrow, { opacity: !search.canOlder ? 0.3 : pressed ? 0.4 : 1 }]}>
                <ChevronUpIcon color={colors.text} />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={t('messages.chat.searchNewer')} disabled={!search.canNewer} onPress={search.newer} style={({ pressed }) => [styles.searchArrow, { opacity: !search.canNewer ? 0.3 : pressed ? 0.4 : 1 }]}>
                <ChevronDownIcon color={colors.text} />
              </Pressable>
            </View>
          ) : conversation.canWrite ? (
            <ChatComposer
              context={attachAd ? <AdContextBanner photoUrl={attachAd.photos[0] ?? null} title={attachAd.title} price={cardPrice(attachAd)} onClose={() => setAdDropped(true)} /> : null}
              replyTo={replyTo}
              editing={editing}
              peerName={peer.displayName}
              onCancelReply={() => setReplyTo(null)}
              onCancelEdit={() => setEditing(null)}
              onSend={send}
              onSaveEdit={(text) => void saveEdit(text)}
              onTyping={() => chatId && sendTyping(chatId)}
              onGifPicking={setGifPicking}
            />
          ) : (
            <View style={[styles.cannot, { borderTopColor: colors.border }]}>
              <Text style={[type.subhead, styles.centerText, { color: colors.muted }]}>{t(CANNOT_WRITE_TEXT[conversation.cannotWriteReason ?? 'blocked'])}</Text>
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>

      <Popover visible={menuAt !== null} anchor={menuAt} onClose={() => setMenuAt(null)}>
        <PopoverItem first title={t('messages.chat.media')} icon={<GalleryIcon color={colors.text} />} onPress={() => { setMenuAt(null); router.push({ pathname: '/messages/media', params: { chatId: conversation.conversationId } }); }} />
        <PopoverItem title={t('messages.chat.search')} icon={<SearchIcon color={colors.text} />} onPress={() => { setMenuAt(null); openSearch(); }} />
        <PopoverItem title={conversation.muted ? t('messages.list.unmute') : t('messages.list.muted')} icon={<MuteIcon color={colors.text} size={20} />} onPress={() => { setMenuAt(null); void toggleMute(); }} />
        <PopoverItem title={t('messages.chat.clear')} icon={<TrashIcon color={colors.text} />} onPress={() => { setMenuAt(null); setClearing(true); }} />
        <PopoverItem danger title={t('messages.chat.block')} icon={<BlockIcon color={colors.danger} />} onPress={() => { setMenuAt(null); block.ask({ profileId: peer.profileId, displayName: peer.displayName }); }} />
      </Popover>

      <ConfirmDialog
        visible={deleting !== null}
        title={t('messages.chat.deleteTitle')}
        confirmTitle={t('common.delete')}
        danger
        loading={busy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleting(null)}
      >
        {deleting?.mine ? <Checkbox compact label={t('messages.chat.deleteForAll', { name: peer.displayName })} checked={deleteForAll} onChange={setDeleteForAll} /> : null}
      </ConfirmDialog>
      <ConfirmDialog
        visible={clearing}
        title={t('messages.chat.clearTitle')}
        message={t('messages.chat.clearMessage')}
        confirmTitle={t('messages.chat.clearConfirm')}
        danger
        loading={busy}
        onConfirm={() => void confirmClear()}
        onCancel={() => setClearing(false)}
      />
      {block.dialog}
      {viewer ? <PhotoViewer photos={viewer.photos} start={viewer.index} onClose={() => setViewer(null)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  centerText: { textAlign: 'center' },
  errorBox: { alignItems: 'center', gap: 12, marginTop: 48, paddingHorizontal: 32 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 8, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  searchHeader: { paddingLeft: 12, paddingRight: 12, minHeight: 50 },
  searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, minHeight: 44, ...rounded('lg') },
  searchInput: { flex: 1, minHeight: 44, paddingVertical: 8 },
  searchCancel: { minHeight: 44, justifyContent: 'center', paddingLeft: 4 },
  searchClear: { minWidth: 32, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 16, paddingRight: 8, minHeight: 52, borderTopWidth: StyleSheet.hairlineWidth },
  searchStatus: { flex: 1, alignItems: 'flex-start' },
  searchArrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  titleCol: { flex: 1, minWidth: 0 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { flexShrink: 1 },
  typingLine: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  more: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  thread: { paddingVertical: 8 },
  threadEmpty: { flexGrow: 1, justifyContent: 'center' },
  older: { paddingVertical: 12 },
  day: { alignItems: 'center', marginVertical: 10 },
  dayPill: { ...rounded('md'), paddingHorizontal: 10, paddingVertical: 3 },
  cannot: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 24, paddingVertical: 16 },
});
