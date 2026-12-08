import { LoadMoreError } from '../../ui/LoadMoreError';
import { notificationPath, type NotificationItem } from '@app/shared';
import { useFocusEffect, useRouter, type Href } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { Button, ErrorText, ListScreen } from '../../ui/components';
import { ScreenBar } from '../../ui/ScreenBar';
import { showToast } from '../../ui/toastStore';
import { type, useColors } from '../../ui/theme';
import { getNotifications, getUnreadCount, markNotificationsRead } from './api';
import { NotificationRow } from './NotificationRow';
import { setUnreadCount } from './unreadStore';

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; items: NotificationItem[]; nextCursor: string | null };

// Список уведомлений. При возвращении на экран перечитывается столько же записей, сколько уже было загружено
function useNotifications() {
  const { token } = useSignedIn();
  const fail = useFail();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);
  const loadedCount = useRef(0);
  // Ответ устаревшего запроса не должен затирать свежий
  const generation = useRef(0);

  const load = useCallback(async () => {
    const mine = ++generation.current;
    setMoreFailed(false);
    try {
      let page = await getNotifications(token);
      const items = [...page.notifications];
      while (page.nextCursor && items.length < loadedCount.current) {
        page = await getNotifications(token, page.nextCursor);
        items.push(...page.notifications);
      }
      if (mine !== generation.current) return;
      loadedCount.current = items.length;
      setState({ status: 'ready', items, nextCursor: page.nextCursor });
      // Число для значка берём у сервера, а не считаем по загруженной части
      void getUnreadCount(token).then((count) => mine === generation.current && setUnreadCount(count)).catch(() => undefined);
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null && mine === generation.current) setState({ status: 'error', message });
    }
  }, [token, fail]);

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
      const page = await getNotifications(token, state.nextCursor);
      if (mine !== generation.current) return;
      setState((current) => {
        if (current.status !== 'ready') return current;
        const known = new Set(current.items.map((item) => item.notificationId));
        const items = [...current.items, ...page.notifications.filter((item) => !known.has(item.notificationId))];
        loadedCount.current = items.length;
        return { status: 'ready', items, nextCursor: page.nextCursor };
      });
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null && mine === generation.current) setMoreFailed(true);
    } finally {
      setLoadingMore(false);
    }
  };

  const markLocal = (ids: string[] | 'all') =>
    setState((current) =>
      current.status === 'ready' ? { ...current, items: current.items.map((item) => (ids === 'all' || ids.includes(item.notificationId) ? { ...item, read: true } : item)) } : current,
    );

  return { token, fail, state, load, refresh, refreshing, more, loadingMore, moreFailed, markLocal };
}

// «Уведомления»: новые сверху, непрочитанные с точкой. Нажатие отмечает прочитанным и открывает нужное место
export function NotificationsScreen() {
  const router = useRouter();
  const colors = useColors();
  const list = useNotifications();
  const { token, fail, state } = list;
  const now = new Date();
  const hasUnread = state.status === 'ready' && state.items.some((item) => !item.read);

  const open = useCallback(
    (item: NotificationItem) => {
      if (!item.read) {
        list.markLocal([item.notificationId]);
        markNotificationsRead(token, { ids: [item.notificationId] })
          .then(() => getUnreadCount(token))
          .then(setUnreadCount)
          .catch(() => undefined);
      }
      // Адрес строит общий код: тот же, что у push
      router.push(notificationPath(item) as Href);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [token, router, list.markLocal],
  );

  const readAll = async () => {
    try {
      await markNotificationsRead(token, { all: true });
      list.markLocal('all');
      setUnreadCount(0);
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null) showToast(message);
    }
  };

  const right = hasUnread ? (
    <Pressable accessibilityRole="button" onPress={() => void readAll()} hitSlop={8} style={({ pressed }) => [styles.readAll, { opacity: pressed ? 0.4 : 1 }]}>
      <Text numberOfLines={1} style={[type.subhead, styles.readAllText, { color: colors.text }]}>
        {t('feed.notifications.readAll')}
      </Text>
    </Pressable>
  ) : undefined;

  return (
    <ListScreen>
      <ScreenBar title={t('feed.notifications.title')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} right={right} />
      <FlatList
        style={styles.list}
        data={state.status === 'ready' ? state.items : []}
        keyExtractor={(item) => item.notificationId}
        renderItem={({ item }) => <NotificationRow item={item} now={now} onPress={open} />}
        refreshControl={<RefreshControl refreshing={list.refreshing} onRefresh={() => void list.refresh()} tintColor={colors.muted} />}
        onEndReached={() => void list.more()}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          state.status === 'loading' ? (
            <ActivityIndicator accessibilityLabel={t('common.loading')} color={colors.primary} style={styles.spinner} />
          ) : state.status === 'error' ? (
            <View style={styles.empty}>
              <ErrorText>{state.message}</ErrorText>
              <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={() => void list.load()} />
            </View>
          ) : (
            <View style={styles.empty}>
              <Bell color={colors.textSecondary} size={40} strokeWidth={1.4} />
              <Text style={[type.body, styles.emptyText, { color: colors.muted }]}>{t('feed.notifications.empty')}</Text>
            </View>
          )
        }
        ListFooterComponent={list.moreFailed ? <LoadMoreError loading={list.loadingMore} onRetry={() => void list.more(true)} /> : list.loadingMore ? <ActivityIndicator color={colors.primary} style={styles.spinner} /> : undefined}
      />
    </ListScreen>
  );
}

const styles = StyleSheet.create({
  readAll: { minHeight: 44, maxWidth: 120, flexShrink: 0, justifyContent: 'center', alignItems: 'flex-end' },
  readAllText: { textAlign: 'right', fontWeight: '600' },
  list: { flex: 1 },
  content: { paddingBottom: 28 },
  spinner: { paddingVertical: 28 },
  empty: { alignItems: 'center', gap: 14, paddingTop: 72, paddingHorizontal: 24 },
  emptyText: { textAlign: 'center' },
});
