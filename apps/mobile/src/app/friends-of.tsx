import type { FriendItem, Friendship } from '@app/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addFriend, getProfileFriends } from '../features/friends/api';
import { RowButton } from '../features/friends/FriendRow';
import { t } from '../i18n';
import { ApiError } from '../lib/api';
import { useSignedIn } from '../lib/session';
import { useFail } from '../lib/useFail';
import { Avatar } from '../ui/Avatar';
import { BackButton } from '../ui/BackButton';
import { Button } from '../ui/components';
import { LockIcon, PeopleIcon } from '../ui/icons';
import { type, useColors } from '../ui/theme';
import { showToast } from '../ui/toastStore';

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'private' } | { status: 'ready'; people: FriendItem[] };

// Друзья другого человека: строка «аватар, имя, @ник» и справа кнопка дружбы по моему состоянию с этим человеком.
// Закрытый аккаунт не другу — замок. Гостю кнопок дружбы нет.
export default function FriendsOfScreen() {
  const { profileId } = useLocalSearchParams<{ profileId: string }>();
  const router = useRouter();
  const colors = useColors();
  const fail = useFail();
  const { token, account, profile: me } = useSignedIn();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [busyId, setBusyId] = useState<string | null>(null);
  // Ответ устаревшего запроса не затирает свежий
  const loadId = useRef(0);
  const isGuest = account.role === 'guest';

  const load = useCallback(async () => {
    const id = ++loadId.current;
    try {
      const people = await getProfileFriends(token, profileId);
      if (id === loadId.current) setState({ status: 'ready', people });
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === 'private_account') {
        if (id === loadId.current) setState({ status: 'private' });
        return;
      }
      const message = await fail(caught);
      if (id === loadId.current && message !== null) setState({ status: 'error', message });
    }
  }, [token, profileId, fail]);
  useEffect(() => {
    void load();
    return () => {
      loadId.current++;
    };
  }, [load]);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/profile'));
  const open = (person: FriendItem) => (person.friendship === 'self' || person.profileId === me?.profileId ? router.push('/profile') : router.push(`/profiles/${person.profileId}`));
  const setFriendship = (person: FriendItem, friendship: Friendship) =>
    setState((current) => (current.status === 'ready' ? { status: 'ready', people: current.people.map((item) => (item.profileId === person.profileId ? { ...item, friendship } : item)) } : current));

  // Показываем то, что ответил сервер: заявка отправлена или сразу дружба
  const add = async (person: FriendItem) => {
    setBusyId(person.profileId);
    try {
      setFriendship(person, await addFriend(token, person.profileId));
    } catch (caught) {
      const text = await fail(caught);
      if (text) showToast(text);
    } finally {
      setBusyId(null);
    }
  };

  const action = (person: FriendItem) => {
    if (isGuest || person.friendship === 'self' || person.friendship === undefined || busyId === person.profileId) return null;
    if (person.friendship === 'none') return <RowButton title={t('profile.friendsOf.add')} label={t('profile.friendsOf.addTo', { name: person.displayName })} onPress={() => void add(person)} />;
    if (person.friendship === 'incoming') return <RowButton primary title={t('profile.friendsOf.accept')} label={t('profile.friendsOf.acceptOf', { name: person.displayName })} onPress={() => void add(person)} />;
    return (
      <Text numberOfLines={1} style={[type.footnote, styles.status, { color: colors.textSecondary }]}>
        {person.friendship === 'outgoing' ? t('profile.friendsOf.sent') : t('profile.friendsOf.friends')}
      </Text>
    );
  };

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={styles.fill}>
        <View style={styles.header}>
          <View style={styles.side}>
            <BackButton inline onPress={back} />
          </View>
          <Text accessibilityRole="header" numberOfLines={1} style={[type.headline, styles.title, { color: colors.textPrimary }]}>
            {t('profile.friendsOf.title')}
          </Text>
          <View style={styles.side} />
        </View>

        {state.status === 'loading' ? (
          <View style={styles.center}>
            <ActivityIndicator color={colors.accent} />
          </View>
        ) : state.status === 'error' ? (
          <View style={styles.center}>
            <Text style={[type.body, styles.centerText, { color: colors.textSecondary }]}>{state.message || t('profile.friendsOf.loadFailed')}</Text>
            <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={() => { setState({ status: 'loading' }); void load(); }} />
          </View>
        ) : state.status === 'private' ? (
          <View style={styles.center}>
            <View style={[styles.lockCircle, { borderColor: colors.border }]}>
              <LockIcon color={colors.text} />
            </View>
            <Text style={[type.headline, styles.centerText, { color: colors.text }]}>{t('profile.friendsOf.locked')}</Text>
            <Text style={[type.subhead, styles.centerText, { color: colors.muted }]}>{t('profile.friendsOf.lockedHint')}</Text>
          </View>
        ) : (
          <FlatList
            data={state.people}
            keyExtractor={(person) => person.profileId}
            ListEmptyComponent={
              <View style={styles.empty}>
                <View style={{ transform: [{ scale: 2 }], opacity: 0.55 }}>
                  <PeopleIcon color={colors.textSecondary} />
                </View>
                <Text style={[type.body, { color: colors.textSecondary }]}>{t('profile.friendsOf.empty')}</Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Pressable accessibilityRole="button" accessibilityLabel={t('profile.friends.openProfile', { name: item.displayName })} onPress={() => open(item)} style={({ pressed }) => [styles.main, { opacity: pressed ? 0.7 : 1 }]}>
                  <Avatar avatarUrl={item.avatarUrl} name={item.displayName} size={46} />
                  <View style={styles.text}>
                    <Text numberOfLines={1} style={[type.subhead, styles.name, { color: colors.textPrimary }]}>{item.displayName}</Text>
                    {item.username ? <Text numberOfLines={1} style={[type.footnote, { color: colors.textSecondary }]}>@{item.username}</Text> : null}
                  </View>
                </Pressable>
                {action(item)}
              </View>
            )}
            contentContainerStyle={styles.list}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: 16 },
  side: { width: 56 },
  title: { flex: 1, textAlign: 'center', fontWeight: '700' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 32 },
  centerText: { textAlign: 'center' },
  lockCircle: { width: 64, height: 64, borderRadius: 32, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  list: { flexGrow: 1, paddingBottom: 24 },
  empty: { alignItems: 'center', gap: 16, paddingTop: 70, paddingHorizontal: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 66, paddingVertical: 10, paddingHorizontal: 16 },
  main: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, minWidth: 0, gap: 1 },
  name: { fontWeight: '700' },
  status: { maxWidth: 130 },
});
