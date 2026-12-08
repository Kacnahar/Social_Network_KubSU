import type { PersonItem } from '@app/shared';
import { LoadMoreError } from '../ui/LoadMoreError';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { searchPeople } from '../features/search/api';
import { t } from '../i18n';
import { useSignedIn } from '../lib/session';
import { useFail } from '../lib/useFail';
import { Avatar } from '../ui/Avatar';
import { BackButton } from '../ui/BackButton';
import { Button } from '../ui/components';
import { SearchIcon } from '../ui/icons';
import { RoleLabel } from '../ui/RoleLabel';
import { SearchField } from '../ui/SearchField';
import { type, useColors } from '../ui/theme';

// Короче двух букв сервер не ищет (кроме ID из 8 цифр) — не спрашиваем зря
const searchable = (text: string) => text.replace(/^#/, '').length >= 2;

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; people: PersonItem[]; nextCursor: string | null };

// Поиск людей по имени, @нику или ID. Результаты по мере ввода (пауза 300 мс), устаревшие ответы отбрасываются
export default function SearchScreen() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  const router = useRouter();
  const colors = useColors();
  const fail = useFail();
  const { token, profile: me } = useSignedIn();
  const [text, setText] = useState(q ?? '');
  const [query, setQuery] = useState((q ?? '').trim());
  const [state, setState] = useState<State>({ status: 'idle' });
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);
  const run = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const load = useCallback(async () => {
    const id = ++run.current;
    setMoreFailed(false);
    if (!searchable(query)) {
      setState({ status: 'idle' });
      return;
    }
    setState({ status: 'loading' });
    try {
      const page = await searchPeople(token, query);
      if (id === run.current) setState({ status: 'ready', people: page.people, nextCursor: page.nextCursor });
    } catch (caught) {
      const message = await fail(caught);
      if (id === run.current && message !== null) setState({ status: 'error', message: message || t('profile.search.failed') });
    }
  }, [token, query, fail]);
  useEffect(() => {
    void load();
    return () => {
      run.current++;
    };
  }, [load]);

  const loadMore = async (manual = false) => {
    if (state.status !== 'ready' || !state.nextCursor || loadingMore || (moreFailed && !manual)) return;
    setMoreFailed(false);
    const id = run.current;
    setLoadingMore(true);
    try {
      const page = await searchPeople(token, query, state.nextCursor);
      if (id !== run.current) return;
      setState((current) => (current.status === 'ready' ? { status: 'ready', people: [...current.people, ...page.people.filter((p) => !current.people.some((c) => c.profileId === p.profileId))], nextCursor: page.nextCursor } : current));
    } catch {
      // Ошибка подгрузки: список остаётся как есть, внизу «Не удалось загрузить» и «Повторить»
      if (id === run.current) setMoreFailed(true);
    } finally {
      setLoadingMore(false);
    }
  };

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const open = (person: PersonItem) => (person.profileId === me?.profileId ? router.push('/profile') : router.push(`/profiles/${person.profileId}`));

  const note = (message: string) => (
    <View style={styles.empty}>
      <View style={{ transform: [{ scale: 1.6 }], opacity: 0.55 }}>
        <SearchIcon color={colors.textSecondary} />
      </View>
      <Text style={[type.body, styles.centerText, { color: colors.textSecondary }]}>{message}</Text>
    </View>
  );

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.fill}>
        <View style={styles.header}>
          <BackButton inline onPress={back} />
          <View style={styles.field}>
            <SearchField autoFocus value={text} onChangeText={setText} placeholder={t('profile.search.placeholder')} />
          </View>
        </View>

        {state.status === 'loading' ? (
          <ActivityIndicator color={colors.accent} style={styles.spinner} />
        ) : state.status === 'idle' ? (
          note(t('profile.search.hint'))
        ) : state.status === 'error' ? (
          <View style={styles.empty}>
            <Text style={[type.body, styles.centerText, { color: colors.textSecondary }]}>{state.message}</Text>
            <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={() => void load()} />
          </View>
        ) : (
          <FlatList
            data={state.people}
            keyExtractor={(person) => person.profileId}
            keyboardShouldPersistTaps="handled"
            onEndReached={() => void loadMore()}
            onEndReachedThreshold={0.5}
            ListEmptyComponent={note(t('profile.search.nobody'))}
            ListFooterComponent={moreFailed ? <LoadMoreError loading={loadingMore} onRetry={() => void loadMore(true)} /> : loadingMore ? <ActivityIndicator color={colors.accent} style={styles.spinner} /> : undefined}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <Pressable accessibilityRole="button" accessibilityLabel={t('profile.search.open', { name: item.displayName })} onPress={() => open(item)} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}>
                <Avatar avatarUrl={item.avatarUrl} name={item.displayName} size={46} />
                <View style={styles.text}>
                  <Text numberOfLines={1} style={[type.subhead, styles.name, { color: colors.textPrimary }]}>{item.displayName}</Text>
                  {item.username ? <Text numberOfLines={1} style={[type.footnote, { color: colors.textSecondary }]}>@{item.username}</Text> : null}
                </View>
                <RoleLabel role={item.role} displayName={item.displayName} isGraduate={item.isGraduate} />
              </Pressable>
            )}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 52, paddingLeft: 12, paddingRight: 16 },
  field: { flex: 1 },
  spinner: { paddingVertical: 24 },
  empty: { alignItems: 'center', gap: 16, paddingTop: 70, paddingHorizontal: 32 },
  centerText: { textAlign: 'center' },
  list: { flexGrow: 1, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 66, paddingVertical: 10, paddingHorizontal: 16 },
  text: { flex: 1, minWidth: 0, gap: 1 },
  name: { fontWeight: '700' },
});
