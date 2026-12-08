import type { FriendItem } from '@app/shared';
import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Animated, Platform, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { addFriend, getFriendRequests, getFriends, removeFriend } from '../features/friends/api';
import { FriendRow } from '../features/friends/FriendRow';
import { openConversation } from '../features/messages/api';
import { DEFAULT_SORT, SORT_OPTIONS, sortPeople, type SortMode } from '../features/friends/sort';
import { useFail } from '../lib/useFail';
import { useSignedIn } from '../lib/session';
import { BackButton } from '../ui/BackButton';
import { Button } from '../ui/components';
import { CollapseRow } from '../ui/CollapseRow';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { CommentIcon, PeopleIcon, SortIcon } from '../ui/icons';
import { useNickname } from '../ui/nicknameStore';
import { Popover, PopoverItem, useAnchor, type Rect } from '../ui/Popover';
import { t } from '../i18n';
import { SearchField } from '../ui/SearchField';
import { radius, type, useColors, useReduceMotion } from '../ui/theme';
import { showToast } from '../ui/toastStore';

// «Друзья»: шапка с вашим @никнеймом, вкладки «Друзья» и «Заявки» (листаются и свайпом), поиск и сортировка, строки без карточек.
//
// Данные настоящие: /v1/friends и /v1/friends/requests; перечитываются при возвращении на экран.
// Гостю экран недоступен. «Написать» — заглушка (личных сообщений нет).

const NATIVE = Platform.OS !== 'web';

export default function FriendsScreen() {
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const { profile, token, account } = useSignedIn();
  const fail = useFail();
  // Нижний отступ списков: с учётом безопасной зоны телефона (полоска «домой»), но не меньше 16 + 24
  const listPadding = { paddingBottom: Math.max(insets.bottom, 16) + 24 };
  const nickname = useNickname(profile?.profileId);

  const [friends, setFriends] = useState<FriendItem[]>([]);
  const [requests, setRequests] = useState<FriendItem[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorText, setErrorText] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const loadId = useRef(0);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortMode>(DEFAULT_SORT);
  // Меню сортировки открывается от той кнопки, которую нажали (в каждой вкладке своя)
  const sortAnchors = [useAnchor(), useAnchor()];
  const [sortAt, setSortAt] = useState<Rect | null>(null);
  const [menuFor, setMenuFor] = useState<{ person: FriendItem; rect: Rect } | null>(null);
  const [removing, setRemoving] = useState<FriendItem | null>(null);
  const [tab, setTab] = useState(0);

  // Вкладки: два экрана рядом, листаются пальцем. Положение прокрутки (scrollX) считает «родной» поток,
  // а полоска под вкладкой — просто его преобразование: пересчёта экрана на каждом кадре нет
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [labelW, setLabelW] = useState<[number, number]>([0, 0]);
  const pager = useRef<ComponentRef<typeof Animated.ScrollView>>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const lastTab = useRef(0);
  const goTo = (index: number) => pager.current?.scrollTo({ x: index * size.width, animated: !reduceMotion });

  const back = () => (router.canGoBack() ? router.back() : router.replace('/profile'));
  const searchAll = () => router.push({ pathname: '/search', params: { q: query.trim() } });
  const open = (person: FriendItem) => router.push(`/profiles/${person.profileId}`);

  // Ответ устаревшего запроса не затирает свежий: учитывается только последний
  const load = useCallback(
    async (mode: 'first' | 'refresh') => {
      const id = ++loadId.current;
      if (mode === 'refresh') setRefreshing(true);
      try {
        const [nextFriends, nextRequests] = await Promise.all([getFriends(token), getFriendRequests(token)]);
        if (id !== loadId.current) return;
        setFriends(nextFriends);
        setRequests(nextRequests);
        setStatus('ready');
      } catch (caught) {
        const text = await fail(caught);
        if (id !== loadId.current || text === null) return;
        if (mode === 'refresh') showToast(text);
        else {
          setErrorText(text);
          setStatus((current) => (current === 'ready' ? current : 'error'));
        }
      } finally {
        if (id === loadId.current) setRefreshing(false);
      }
    },
    [token, fail],
  );
  useFocusEffect(
    useCallback(() => {
      void load('first');
    }, [load]),
  );
  const retry = () => {
    setStatus('loading');
    void load('first');
  };

  // Поиск, потом сортировка; при смене сортировки список на мгновение гаснет и «собирается» заново
  const needle = query.trim().toLowerCase();
  const match = (person: FriendItem) => !needle || (person.username ?? '').toLowerCase().includes(needle) || person.displayName.toLowerCase().includes(needle);
  const shownFriends = useMemo(() => sortPeople(friends.filter(match), sort), [friends, needle, sort]); // eslint-disable-line react-hooks/exhaustive-deps
  const shownRequests = useMemo(() => sortPeople(requests.filter(match), sort), [requests, needle, sort]); // eslint-disable-line react-hooks/exhaustive-deps
  const fade = useRef(new Animated.Value(1)).current;
  const firstSort = useRef(true);
  useEffect(() => {
    if (firstSort.current || reduceMotion) {
      firstSort.current = false;
      return;
    }
    fade.setValue(0.35);
    Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: NATIVE }).start();
  }, [sort, fade, reduceMotion]);

  // Сначала сервер, потом строка плавно исчезает; при ошибке остаётся на месте
  const accept = async (person: FriendItem, remove: () => void) => {
    try {
      await addFriend(token, person.profileId);
      setFriends((current) => [{ ...person, since: new Date().toISOString() }, ...current.filter((item) => item.profileId !== person.profileId)]);
      remove();
    } catch (caught) {
      const text = await fail(caught);
      if (text) showToast(text);
    }
  };
  const decline = async (person: FriendItem, remove: () => void) => {
    try {
      await removeFriend(token, person.profileId);
      remove();
    } catch (caught) {
      const text = await fail(caught);
      if (text) showToast(text);
    }
  };
  const dropRequest = (profileId: string) => setRequests((current) => current.filter((item) => item.profileId !== profileId));
  const confirmRemove = async () => {
    const person = removing;
    setRemoving(null);
    if (!person) return;
    try {
      await removeFriend(token, person.profileId);
      setFriends((current) => current.filter((item) => item.profileId !== person.profileId));
    } catch (caught) {
      const text = await fail(caught);
      if (text) showToast(text);
    }
  };

  // Полоска: одна и та же вьюха, которая двигается (translateX) и растягивается (scaleX) по положению прокрутки
  const ready = size.width > 0 && labelW[0] > 0 && labelW[1] > 0;
  const range = [0, Math.max(size.width, 1)];
  const BASE = 100;
  const lineStyle = ready
    ? {
        transform: [
          { translateX: scrollX.interpolate({ inputRange: range, outputRange: [size.width / 4 - BASE / 2, (size.width * 3) / 4 - BASE / 2] }) },
          { scaleX: scrollX.interpolate({ inputRange: range, outputRange: [labelW[0] / BASE, labelW[1] / BASE] }) },
        ],
      }
    : { opacity: 0 };

  const tabLabel = (index: 0 | 1, title: string, count: number) => (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected: tab === index }} onPress={() => goTo(index)} style={styles.tab}>
      <View
        onLayout={(event) => {
          const w = Math.round(event.nativeEvent.layout.width);
          setLabelW((current) => (current[index] === w ? current : index === 0 ? [w, current[1]] : [current[0], w]));
        }}
      >
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[type.headline, { color: tab === index ? colors.textPrimary : colors.textSecondary }]}>
          {title} <Text style={{ fontWeight: '400' }}>{count}</Text>
        </Text>
      </View>
    </Pressable>
  );

  // Шапка каждого списка: поиск и кнопка сортировки
  const listHeader = (page: 0 | 1) => (
    <View>
      <View style={styles.search}>
        <View style={styles.searchField}>
          <SearchField value={query} onChangeText={setQuery} placeholder={t('common.search')} />
        </View>
        <Pressable
          accessibilityRole="button"
          ref={sortAnchors[page]?.ref}
          accessibilityLabel={sort === DEFAULT_SORT ? t('profile.friends.sortLabel') : t('profile.friends.sortChanged')}
          onPress={() => sortAnchors[page]?.measure(setSortAt)}
          style={({ pressed }) => [styles.sortButton, { backgroundColor: colors.surfaceSecondary, opacity: pressed ? 0.7 : 1 }]}
        >
          <SortIcon color={colors.textPrimary} />
          {sort !== DEFAULT_SORT ? <View style={[styles.sortDot, { backgroundColor: colors.primary, borderColor: colors.surfaceSecondary }]} /> : null}
        </Pressable>
      </View>
    </View>
  );

  if (account.role === 'guest') return <Redirect href="/profile" />;

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.fill}>
        <View style={styles.header}>
          <View style={styles.headerSide}>
            <BackButton onPress={back} />
          </View>
          <Text accessibilityRole="header" numberOfLines={1} style={[type.headline, styles.headerTitle, { color: colors.textPrimary }]}>
            {nickname ? `@${nickname}` : (profile?.displayName ?? t('profile.friends.title'))}
          </Text>
          <View style={styles.headerSide} />
        </View>

        <View accessibilityRole="tablist" style={[styles.tabs, { borderBottomColor: colors.border }]}>
          {tabLabel(0, t('profile.friends.tabFriends'), friends.length)}
          {tabLabel(1, t('profile.friends.tabRequests'), requests.length)}
          <Animated.View pointerEvents="none" style={[styles.line, { backgroundColor: colors.primary, width: BASE }, lineStyle]} />
        </View>

        {/* Страницы вкладок: у каждой высота ровно с экран, поэтому список внутри прокручивается сам */}
        <View style={styles.fill} onLayout={(event) => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}>
          {status === 'loading' ? (
            <View style={styles.center}>
              <ActivityIndicator color={colors.accent} />
            </View>
          ) : status === 'error' ? (
            <View style={styles.center}>
              <Text style={[type.body, { color: colors.textSecondary, textAlign: 'center' }]}>{errorText || t('profile.friends.loadFailed')}</Text>
              <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={retry} />
            </View>
          ) : size.width > 0 ? (
            <Animated.ScrollView
              ref={pager}
              horizontal
              pagingEnabled
              bounces={false}
              showsHorizontalScrollIndicator={false}
              scrollEventThrottle={16}
              onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
                useNativeDriver: NATIVE,
                listener: (event: { nativeEvent: { contentOffset: { x: number } } }) => {
                  const next = Math.round(event.nativeEvent.contentOffset.x / size.width);
                  // Экран перерисовывается только когда вкладка действительно сменилась, а не на каждый кадр
                  if (next !== lastTab.current) {
                    lastTab.current = next;
                    setTab(next);
                  }
                },
              })}
            >
              <View style={{ width: size.width, height: size.height }}>
                <Animated.FlatList
                  style={{ opacity: fade }}
                  data={shownFriends}
                  keyExtractor={(person) => person.profileId}
                  keyboardShouldPersistTaps="handled"
                  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load('refresh')} tintColor={colors.accent} />}
                  ListHeaderComponent={listHeader(0)}
                  renderItem={({ item }) => <FriendRow mode="friend" person={item} onOpen={() => open(item)} onMenu={(rect) => setMenuFor({ person: item, rect })} />}
                  ListEmptyComponent={<Placeholder text={needle ? t('profile.friends.nobody') : t('profile.friends.noFriends')} onSearchAll={needle ? searchAll : undefined} />}
                  contentContainerStyle={[styles.list, listPadding]}
                  initialNumToRender={14}
                />
              </View>
              <View style={{ width: size.width, height: size.height }}>
                <Animated.FlatList
                  style={{ opacity: fade }}
                  data={shownRequests}
                  keyExtractor={(person) => person.profileId}
                  keyboardShouldPersistTaps="handled"
                  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load('refresh')} tintColor={colors.accent} />}
                  ListHeaderComponent={listHeader(1)}
                  renderItem={({ item }) => (
                    <CollapseRow onRemove={() => dropRequest(item.profileId)}>
                      {(remove) => (
                        <FriendRow
                          mode="request"
                          person={item}
                          onOpen={() => open(item)}
                          onAccept={() => void accept(item, remove)}
                          onDecline={() => void decline(item, remove)}
                        />
                      )}
                    </CollapseRow>
                  )}
                  ListEmptyComponent={<Placeholder text={needle ? t('profile.friends.nobody') : t('profile.friends.noRequests')} onSearchAll={needle ? searchAll : undefined} />}
                  contentContainerStyle={[styles.list, listPadding]}
                />
              </View>
            </Animated.ScrollView>
          ) : null}
        </View>
      </SafeAreaView>

      <Popover visible={sortAt !== null} anchor={sortAt} onClose={() => setSortAt(null)}>
        {SORT_OPTIONS.map((option, index) => (
          <PopoverItem
            key={option.value}
            first={index === 0}
            title={option.label}
            selected={sort === option.value}
            onPress={() => {
              setSort(option.value);
              setSortAt(null);
            }}
          />
        ))}
      </Popover>

      <Popover visible={menuFor !== null} anchor={menuFor?.rect ?? null} onClose={() => setMenuFor(null)}>
        <PopoverItem
          first
          title={t('profile.friends.write')}
          icon={<CommentIcon color={colors.textPrimary} background={colors.surface} />}
          onPress={() => {
            const person = menuFor?.person;
            setMenuFor(null);
            if (!person) return;
            // Открыть (или создать) переписку с другом
            openConversation(token, person.profileId)
              .then((conversation) => router.push({ pathname: '/messages/[chatId]', params: { chatId: conversation.conversationId } }))
              .catch(async (caught) => {
                const message = await fail(caught);
                if (message !== null) showToast(message);
              });
          }}
        />
        <PopoverItem
          danger
          title={t('profile.friends.removeAction')}
          onPress={() => {
            setRemoving(menuFor?.person ?? null);
            setMenuFor(null);
          }}
        />
      </Popover>

      <ConfirmDialog
        visible={removing !== null}
        title={t('profile.friends.removeTitle')}
        message={removing ? t('profile.friends.removeMessage', { name: removing.displayName }) : undefined}
        confirmTitle={t('common.delete')}
        danger
        onConfirm={() => void confirmRemove()}
        onCancel={() => setRemoving(null)}
      />
    </View>
  );
}

// Пустое состояние: тонкая иконка и спокойный текст
function Placeholder({ text, onSearchAll }: { text: string; onSearchAll?: () => void }) {
  const colors = useColors();
  return (
    <View style={styles.empty}>
      <View style={{ transform: [{ scale: 2 }], opacity: 0.55 }}>
        <PeopleIcon color={colors.textSecondary} />
      </View>
      <Text style={[type.body, { color: colors.textSecondary }]}>{text}</Text>
      {onSearchAll ? <Button variant="secondary" size="compact" title={t('profile.search.showAll')} onPress={onSearchAll} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: 16 },
  headerSide: { width: 56 },
  headerTitle: { flex: 1, textAlign: 'center', fontWeight: '700' },
  tabs: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  line: { position: 'absolute', left: 0, bottom: -StyleSheet.hairlineWidth, height: 2, borderRadius: 1 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 },
  searchField: { flex: 1 },
  sortButton: { width: 44, height: 44, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center' },
  sortDot: { position: 'absolute', top: 7, right: 7, width: 9, height: 9, borderRadius: 4.5, borderWidth: 1.5 },
  list: { flexGrow: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 32 },
  empty: { alignItems: 'center', gap: 16, paddingTop: 70, paddingHorizontal: 32 },
});
