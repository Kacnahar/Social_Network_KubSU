import { can } from '@app/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useGuestInvite } from '../../features/forum/GuestInvite';
import { TopicRow } from '../../features/forum/TopicRow';
import { FORUM_CATEGORIES, TOPIC_SORTS, categoryLabel, markVisited, sectionTopics, useNow, type ForumCategory, type TopicSort } from '../../features/forum/forum';
import { useCanCreateTopic, useTopics } from '../../features/forum/store';
import { showToast } from '../../ui/toastStore';
import { t } from '../../i18n';
import { useSignedIn } from '../../lib/session';
import { Button, ListScreen } from '../../ui/components';
import { SlidersIcon } from '../../ui/icons';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { PlusButton } from '../../ui/PlusButton';
import { ScreenBar } from '../../ui/ScreenBar';
import { SearchField } from '../../ui/SearchField';
import { type, useColors, useReduceMotion } from '../../ui/theme';

// Раздел форума: поиск внутри, кнопка «Фильтр» (всплывающее меню), закреплённые темы сверху
export default function ForumSectionScreen() {
  const router = useRouter();
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  const params = useLocalSearchParams<{ category?: string }>();
  const category: ForumCategory = FORUM_CATEGORIES.some((item) => item.value === params.category) ? (params.category as ForumCategory) : 'study';
  const { account } = useSignedIn();
  const topics = useTopics();
  const invite = useGuestInvite();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<TopicSort>('new');
  const [filterAt, setFilterAt] = useState<Rect | null>(null);
  // Обратный отсчёт в строках тем обновляется раз в минуту
  const now = useNow();
  const anchor = useAnchor();
  const shown = sectionTopics(topics, category, query, sort);
  const canPublish = can(account.role, 'publish');
  // Темы создают подтверждённые студенты и преподаватели (сервер сообщает вместе со списком тем)
  const canCreate = useCanCreateTopic();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/catalog/forum'));
  const create = () => (!canPublish ? invite.ask() : canCreate ? router.push({ pathname: '/catalog/forum-new', params: { category } }) : showToast(t('catalog.forum.createVerifiedOnly')));

  useEffect(() => {
    markVisited(category);
  }, [category]);

  // Смена порядка плавная: список на миг бледнеет
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduceMotion) return;
    fade.setValue(0.35);
    Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [sort, fade, reduceMotion]);

  return (
    <ListScreen>
      <ScreenBar title={categoryLabel(category)} onBack={back} right={<PlusButton label={t('catalog.forum.createTopic')} onPress={create} />} />
      <View style={styles.searchRow}>
        <View style={styles.search}>
          <SearchField value={query} onChangeText={setQuery} placeholder={t('catalog.forum.searchSection')} />
        </View>
        <View ref={anchor.ref} collapsable={false}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={sort === 'new' ? t('catalog.forum.filter') : t('catalog.forum.filterValue', { value: TOPIC_SORTS.find((item) => item.value === sort)?.label })}
            onPress={() => anchor.measure(setFilterAt)}
            style={({ pressed }) => [styles.filter, { opacity: pressed ? 0.4 : 1 }]}
          >
            <SlidersIcon color={colors.textPrimary} />
            {sort !== 'new' ? <View style={[styles.dot, { backgroundColor: colors.primary }]} /> : null}
          </Pressable>
        </View>
      </View>
      <Animated.View style={[styles.fill, { opacity: fade }]}>
        <FlatList
          data={shown}
          keyExtractor={(topic) => topic.topicId}
          renderItem={({ item }) => <TopicRow topic={item} now={now} onPress={() => router.push({ pathname: '/catalog/forum-topic', params: { topicId: item.topicId } })} />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={[type.body, { color: colors.muted }]}>{query.trim() || sort !== 'new' ? t('common.nothingFound') : t('catalog.forum.noTopics')}</Text>
              {query.trim() === '' && sort === 'new' ? <Button title={t('catalog.forum.createTopic')} size="compact" square onPress={create} /> : null}
            </View>
          }
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />
      </Animated.View>
      <Popover visible={filterAt !== null} anchor={filterAt} onClose={() => setFilterAt(null)}>
        {TOPIC_SORTS.map((item) => (
          <PopoverItem
            key={item.value}
            title={item.label}
            selected={sort === item.value}
            onPress={() => {
              setFilterAt(null);
              setSort(item.value);
            }}
          />
        ))}
      </Popover>
      {invite.dialog}
    </ListScreen>
  );
}

const styles = StyleSheet.create({
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },
  search: { flex: 1, minWidth: 0 },
  filter: { minWidth: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 8, right: 8, width: 7, height: 7, borderRadius: 4 },
  fill: { flex: 1 },
  content: { paddingBottom: 28 },
  emptyBox: { alignItems: 'center', gap: 16, paddingVertical: 48 },
});
