import type { LikeTarget, LikedItem, LikesFilter } from '@app/shared';
import { LoadMoreError } from '../../ui/LoadMoreError';
import { useFocusEffect, useRouter } from 'expo-router';
import { useBlockedIds } from '../blocks/store';
import { FileText, Heart, MessageCircle, MessageSquareText, MessagesSquare } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ApiError, mediaUrl } from '../../lib/api';
import { formatPostTime } from '../../lib/relativeTime';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { Avatar } from '../../ui/Avatar';
import { Button, ErrorText, ListScreen } from '../../ui/components';
import { ScreenBar } from '../../ui/ScreenBar';
import { radius, type, useColors } from '../../ui/theme';
import { showToast } from '../../ui/toastStore';
import { getMyLike, getMyLikes } from './api';
import { likedContext, likedHref } from './links';
import { t } from '../../i18n';

const FILTERS: readonly { value: LikesFilter; label: string }[] = [
  { value: 'all', get label() { return t('feed.liked.all'); } },
  { value: 'post', get label() { return t('feed.liked.post'); } },
  { value: 'comment', get label() { return t('feed.liked.comment'); } },
  { value: 'forum', get label() { return t('feed.liked.forum'); } },
];

const TYPE_ICON: Record<LikeTarget, typeof FileText> = { post: FileText, comment: MessageCircle, forum_topic: MessagesSquare, forum_message: MessageSquareText };
const TYPE_NAME: Record<LikeTarget, string> = {
  get post() { return t('feed.liked.typePost'); },
  get comment() { return t('feed.liked.typeComment'); },
  get forum_topic() { return t('feed.liked.typeTopic'); },
  get forum_message() { return t('feed.liked.typeMessage'); },
};

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; items: LikedItem[]; nextCursor: string | null };

const keyOf = (item: LikedItem) => `${item.type}:${item.id}`;

// Список моих лайков. При возвращении на экран перечитывается столько же, сколько уже было загружено:
// снятые и удалённые пропадают, а место прокрутки не теряется
function useLikes(filter: LikesFilter) {
  const { token } = useSignedIn();
  const fail = useFail();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);
  const loaded = useRef({ filter, count: 0 });
  // Ответ устаревшего запроса (сменили фильтр) не должен затирать свежий
  const generation = useRef(0);

  const load = useCallback(async () => {
    const mine = ++generation.current;
    setMoreFailed(false);
    if (loaded.current.filter !== filter) {
      loaded.current = { filter, count: 0 };
      setState({ status: 'loading' });
    }
    try {
      let page = await getMyLikes(token, filter);
      const items = [...page.items];
      while (page.nextCursor && items.length < loaded.current.count) {
        page = await getMyLikes(token, filter, page.nextCursor);
        items.push(...page.items);
      }
      if (mine !== generation.current) return;
      loaded.current.count = items.length;
      setState({ status: 'ready', items, nextCursor: page.nextCursor });
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null && mine === generation.current) setState({ status: 'error', message });
    }
  }, [token, filter, fail]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const more = async (manual = false) => {
    if (state.status !== 'ready' || !state.nextCursor || loadingMore || (moreFailed && !manual)) return;
    setMoreFailed(false);
    const mine = generation.current;
    setLoadingMore(true);
    try {
      const page = await getMyLikes(token, filter, state.nextCursor);
      if (mine !== generation.current) return;
      setState((current) => {
        if (current.status !== 'ready') return current;
        const known = new Set(current.items.map(keyOf));
        const items = [...current.items, ...page.items.filter((item) => !known.has(keyOf(item)))];
        loaded.current.count = items.length;
        return { status: 'ready', items, nextCursor: page.nextCursor };
      });
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null && mine === generation.current) setMoreFailed(true);
    } finally {
      setLoadingMore(false);
    }
  };

  const drop = (item: LikedItem) => setState((current) => (current.status === 'ready' ? { ...current, items: current.items.filter((other) => keyOf(other) !== keyOf(item)) } : current));

  return { state, load, refresh, refreshing, more, loadingMore, moreFailed, drop };
}

function Row({ item, now, onPress }: { item: LikedItem; now: Date; onPress: () => void }) {
  const colors = useColors();
  const Icon = TYPE_ICON[item.type];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${TYPE_NAME[item.type]}: ${item.author.displayName}. ${item.text}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { borderBottomColor: colors.border, opacity: pressed ? 0.6 : 1 }]}
    >
      <View style={styles.icon}>
        <Icon color={colors.textSecondary} size={16} strokeWidth={1.8} />
      </View>
      <View style={styles.body}>
        <View style={styles.who}>
          <Avatar avatarUrl={item.author.avatarUrl} name={item.author.displayName} size={24} />
          <Text numberOfLines={1} style={[type.subhead, styles.name, { color: colors.text }]}>
            {item.author.displayName}
          </Text>
        </View>
        <Text numberOfLines={2} style={[type.body, { color: item.text ? colors.text : colors.muted }]}>
          {item.text || t('feed.liked.photo')}
        </Text>
        {/* Длинное название поста или темы обрезается, дата видна всегда */}
        <View style={styles.meta}>
          <Text numberOfLines={1} style={[type.footnote, styles.context, { color: colors.muted }]}>
            {likedContext(item)}
          </Text>
          <Text numberOfLines={1} style={[type.footnote, styles.date, { color: colors.muted }]}>
            · {formatPostTime(new Date(item.likedAt), now)}
          </Text>
        </View>
      </View>
      {item.previewUrl ? <Image source={{ uri: mediaUrl(item.previewUrl) ?? undefined }} accessibilityIgnoresInvertColors style={[styles.preview, { backgroundColor: colors.fill }]} /> : null}
    </Pressable>
  );
}

// «Мне нравится»: всё, что я лайкнул. Каждый пункт открывает ровно то место, где лежит оригинал
export function LikedScreen({ onBack }: { onBack: () => void }) {
  const router = useRouter();
  const colors = useColors();
  const { token } = useSignedIn();
  const fail = useFail();
  const [filter, setFilter] = useState<LikesFilter>('all');
  const likes = useLikes(filter);
  const blockedIds = useBlockedIds();
  const { state } = likes;
  const opening = useRef(false);
  const now = new Date();

  const open = async (item: LikedItem) => {
    if (opening.current) return;
    opening.current = true;
    try {
      await getMyLike(token, item.type, item.id);
      router.push(likedHref(item));
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === 'not_found') {
        showToast(t('feed.liked.deleted'));
        likes.drop(item);
      } else {
        const message = await fail(caught);
        if (message !== null) showToast(message);
      }
    } finally {
      opening.current = false;
    }
  };

  return (
    <ListScreen>
      <ScreenBar title={t('feed.liked.title')} onBack={onBack} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.segmentsScroll} contentContainerStyle={styles.segments} accessibilityRole="tablist">
        {FILTERS.map((option) => {
          const active = option.value === filter;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => setFilter(option.value)}
              hitSlop={{ top: 5, bottom: 5 }}
              style={({ pressed }) => [styles.segment, { backgroundColor: active ? colors.primary : colors.fill, opacity: pressed ? 0.7 : 1 }]}
            >
              <Text numberOfLines={1} style={[type.footnote, styles.segmentText, { color: active ? colors.onPrimary : colors.text }]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <FlatList
        style={styles.list}
        data={state.status === 'ready' ? state.items.filter((item) => !blockedIds.has(item.author.profileId)) : []}
        keyExtractor={keyOf}
        renderItem={({ item }) => <Row item={item} now={now} onPress={() => void open(item)} />}
        refreshControl={<RefreshControl refreshing={likes.refreshing} onRefresh={() => void likes.refresh()} tintColor={colors.muted} />}
        onEndReached={() => void likes.more()}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          state.status === 'loading' ? (
            <ActivityIndicator accessibilityLabel={t('common.loading')} color={colors.primary} style={styles.spinner} />
          ) : state.status === 'error' ? (
            <View style={styles.empty}>
              <ErrorText>{state.message}</ErrorText>
              <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={() => void likes.load()} />
            </View>
          ) : (
            <View style={styles.empty}>
              <Heart color={colors.textSecondary} size={40} strokeWidth={1.4} />
              <Text style={[type.body, styles.emptyText, { color: colors.muted }]}>{t('feed.liked.empty')}</Text>
            </View>
          )
        }
        ListFooterComponent={likes.moreFailed ? <LoadMoreError loading={likes.loadingMore} onRetry={() => void likes.more(true)} /> : likes.loadingMore ? <ActivityIndicator color={colors.primary} style={styles.spinner} /> : undefined}
      />
    </ListScreen>
  );
}

const styles = StyleSheet.create({
  // Короткие подписи растягиваются на всю ширину, длинные (армянский) — ряд прокручивается вбок
  segmentsScroll: { flexGrow: 0, marginHorizontal: -20 },
  segments: { flexGrow: 1, flexDirection: 'row', gap: 6, paddingTop: 4, paddingBottom: 8, paddingHorizontal: 20 },
  segment: { flexGrow: 1, minHeight: 34, borderRadius: radius.control, borderCurve: 'continuous', paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  segmentText: { fontWeight: '600' },
  list: { flex: 1 },
  content: { paddingBottom: 28 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  icon: { width: 18, height: 24, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, minWidth: 0, gap: 3 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flexShrink: 1, fontWeight: '700' },
  meta: { flexDirection: 'row', alignItems: 'center' },
  context: { flexShrink: 1, minWidth: 0 },
  date: { flexShrink: 0, marginLeft: 4 },
  preview: { width: 56, height: 56, borderRadius: 8, borderCurve: 'continuous' },
  spinner: { paddingVertical: 28 },
  empty: { alignItems: 'center', gap: 14, paddingTop: 72, paddingHorizontal: 24 },
  emptyText: { textAlign: 'center' },
});
