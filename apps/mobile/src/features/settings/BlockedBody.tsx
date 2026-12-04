import type { BlockedItem } from '@app/shared';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { dateFormat } from '../../i18n/format';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { Avatar } from '../../ui/Avatar';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { Button, ErrorText } from '../../ui/components';
import { SearchField } from '../../ui/SearchField';
import { showToast } from '../../ui/toastStore';
import { radius, type, useColors } from '../../ui/theme';
import { getBlocked, unblockUser } from '../blocks/api';
import { markUnblocked } from '../blocks/store';
import { EmptyState } from './parts';

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; items: BlockedItem[]; nextCursor: string | null; total: number };

const ROW_HEIGHT = 68;

// Строка плавно сворачивается, когда человека разблокировали
function Row({ item, last, leaving, onPress, onGone }: { item: BlockedItem; last: boolean; leaving: boolean; onPress: () => void; onGone: () => void }) {
  const colors = useColors();
  const open = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!leaving) return;
    Animated.timing(open, { toValue: 0, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(({ finished }) => {
      if (finished) onGone();
    });
  }, [leaving, open, onGone]);
  return (
    <Animated.View style={{ opacity: open, maxHeight: open.interpolate({ inputRange: [0, 1], outputRange: [0, 200] }), overflow: 'hidden' }}>
      <View style={[styles.row, !last && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
        <Avatar avatarUrl={item.avatarUrl} name={item.displayName} size={44} />
        <View style={styles.text}>
          <Text numberOfLines={2} style={[type.body, styles.name, { color: colors.text }]}>
            {item.displayName}
          </Text>
          {item.username ? (
            <Text numberOfLines={1} style={[type.footnote, { color: colors.muted }]}>
              @{item.username}
            </Text>
          ) : null}
          <Text numberOfLines={2} style={[type.footnote, { color: colors.muted }]}>
            {t('settings.blocked.blockedOn', { date: dateFormat({ day: 'numeric', month: 'long' }).format(new Date(item.blockedAt)) })}
          </Text>
        </View>
        {/* Кнопка в тонкой рамке с углами radius.control, без заливки */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('settings.blocked.unblockLabel', { name: item.displayName })}
          hitSlop={{ top: 5, bottom: 5, left: 6, right: 6 }}
          onPress={onPress}
          style={({ pressed }) => [styles.unblock, { borderColor: colors.border, opacity: pressed ? 0.6 : 1 }]}
        >
          <Text numberOfLines={1} style={[type.footnote, styles.unblockText, { color: colors.text }]}>{t('settings.blocked.unblock')}</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

// «Заблокированные»: поиск, список с аватаркой, именем, @никнеймом, датой и кнопкой «Разблокировать» (с подтверждением)
export function BlockedBody() {
  const colors = useColors();
  const { token } = useSignedIn();
  const fail = useFail();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [query, setQuery] = useState('');
  const [target, setTarget] = useState<BlockedItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState<Set<string>>(() => new Set());
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);
  // Номер последнего запроса: ответ устаревшего не должен затирать свежий
  const latest = useRef(0);

  const load = useCallback(async () => {
    const mine = ++latest.current;
    try {
      const page = await getBlocked(token);
      if (mine !== latest.current) return;
      setState({ status: 'ready', items: page.items, nextCursor: page.nextCursor, total: page.total });
    } catch (caught) {
      const message = await fail(caught);
      if (mine !== latest.current || message === null) return;
      setState((current) => (current.status === 'ready' ? current : { status: 'error', message }));
    }
  }, [token, fail]);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const loadMore = async () => {
    if (state.status !== 'ready' || !state.nextCursor || loadingMore) return;
    const mine = ++latest.current;
    setLoadingMore(true);
    setMoreError(null);
    try {
      const page = await getBlocked(token, state.nextCursor);
      if (mine !== latest.current) return;
      setState((current) => {
        if (current.status !== 'ready') return current;
        const known = new Set(current.items.map((item) => item.profileId));
        return { status: 'ready', items: [...current.items, ...page.items.filter((item) => !known.has(item.profileId))], nextCursor: page.nextCursor, total: page.total };
      });
    } catch (caught) {
      const message = await fail(caught);
      if (mine === latest.current && message !== null) setMoreError(message);
    } finally {
      setLoadingMore(false);
    }
  };

  const unblock = async () => {
    if (!target) return;
    const person = target;
    setBusy(true);
    try {
      await unblockUser(token, person.profileId);
      markUnblocked(person.profileId);
      showToast(t('settings.blocked.unblockedToast'));
      setLeaving((current) => new Set(current).add(person.profileId));
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null) showToast(message);
    } finally {
      setBusy(false);
      setTarget(null);
    }
  };

  const gone = useCallback((profileId: string) => {
    setLeaving((current) => {
      const next = new Set(current);
      next.delete(profileId);
      return next;
    });
    setState((current) => (current.status === 'ready' ? { ...current, items: current.items.filter((item) => item.profileId !== profileId), total: Math.max(0, current.total - 1) } : current));
  }, []);

  if (state.status === 'loading') return <ActivityIndicator accessibilityLabel={t('common.loading')} color={colors.accent} style={styles.center} />;
  if (state.status === 'error') {
    return (
      <View style={styles.center}>
        <ErrorText>{state.message}</ErrorText>
        <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={() => void (setState({ status: 'loading' }), load())} />
      </View>
    );
  }

  const words = query.trim().toLowerCase();
  const shown = state.items.filter((item) => !words || `${item.displayName} ${item.username ?? ''}`.toLowerCase().includes(words));

  return (
    <View style={styles.page}>
      {state.items.length > 0 ? <SearchField value={query} onChangeText={setQuery} placeholder={t('settings.blocked.search')} /> : null}
      {state.items.length === 0 ? <EmptyState text={t('settings.blocked.none')} /> : null}
      {state.items.length > 0 && shown.length === 0 ? <EmptyState text={t('settings.nothingFound')} /> : null}
      <View style={styles.list}>
        {shown.map((item, index) => (
          <Row key={item.profileId} item={item} last={index === shown.length - 1} leaving={leaving.has(item.profileId)} onPress={() => setTarget(item)} onGone={() => gone(item.profileId)} />
        ))}
      </View>
      {state.nextCursor ? (
        <View style={styles.more}>
          <ErrorText>{moreError}</ErrorText>
          <Button variant="secondary" size="compact" square title={t('common.showMore')} loading={loadingMore} onPress={() => void loadMore()} />
        </View>
      ) : null}
      <ConfirmDialog
        visible={target !== null}
        title={t('settings.blocked.confirmTitle', { name: target?.displayName ?? '' })}
        message={t('settings.blocked.confirmMessage')}
        confirmTitle={t('settings.blocked.unblock')}
        loading={busy}
        onConfirm={() => void unblock()}
        onCancel={() => setTarget(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  unblock: { minHeight: 34, paddingHorizontal: 12, borderWidth: 1, borderRadius: radius.control, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  unblockText: { fontWeight: '600' },
  page: { gap: 8, paddingTop: 4 },
  list: { marginHorizontal: -20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: ROW_HEIGHT, paddingHorizontal: 20, paddingVertical: 10 },
  text: { flex: 1, minWidth: 0, gap: 1 },
  name: { fontWeight: '600' },
  center: { alignItems: 'center', gap: 12, paddingVertical: 32 },
  more: { alignItems: 'center', gap: 8, paddingVertical: 8 },
});
