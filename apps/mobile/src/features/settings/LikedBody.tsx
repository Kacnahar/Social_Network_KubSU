import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LikedPosts } from '../posts/LikedPosts';
import { TopicRow } from '../forum/TopicRow';
import { isForumLiked, useTopics } from '../forum/forum';
import { useRouter } from 'expo-router';
import { SlidersIcon } from '../../ui/icons';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { UnderlineTabs } from '../../ui/UnderlineTabs';
import { type, useColors } from '../../ui/theme';
import { applyLikedFilter } from './liked';
import { EmptyState } from './parts';
import { LIKED_EMPTY, LIKED_FILTERS, LIKED_TABS, type LikedFilter } from './settingsContent';

type Tab = (typeof LIKED_TABS)[number]['value'];

// «Мне нравится»: вкладки Публикации / Комментарии / Форумы и кнопка «Фильтр» (всплывающее меню)
export function LikedBody() {
  const router = useRouter();
  const colors = useColors();
  const [tab, setTab] = useState<Tab>('posts');
  const [filter, setFilter] = useState<LikedFilter>('new');
  const [at, setAt] = useState<Rect | null>(null);
  const anchor = useAnchor();
  const now = useRef(new Date()).current;
  const topics = useTopics();
  const likedTopics = applyLikedFilter(
    topics.filter((topic) => isForumLiked(topic.topicId)),
    (topic) => topic.createdAt,
    filter,
    now,
  );

  return (
    <View>
      <UnderlineTabs options={LIKED_TABS} value={tab} onChange={setTab} />
      <View style={styles.bar}>
        <Text style={[type.footnote, { color: colors.muted }]}>{LIKED_FILTERS.find((item) => item.value === filter)?.label}</Text>
        <View ref={anchor.ref} collapsable={false}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={filter === 'new' ? 'Фильтр' : 'Фильтр: изменён'}
            onPress={() => anchor.measure(setAt)}
            style={({ pressed }) => [styles.filter, { opacity: pressed ? 0.4 : 1 }]}
          >
            <SlidersIcon color={colors.textPrimary} />
            {filter !== 'new' ? <View style={[styles.dot, { backgroundColor: colors.primary }]} /> : null}
          </Pressable>
        </View>
      </View>

      {tab === 'posts' ? <LikedPosts filter={filter} now={now} /> : null}
      {tab === 'comments' ? <EmptyState text={LIKED_EMPTY.comments} /> : null}
      {tab === 'forums' ? (
        likedTopics.length === 0 ? (
          <EmptyState text={LIKED_EMPTY.forums} />
        ) : (
          <View>
            {likedTopics.map((topic) => (
              <TopicRow key={topic.topicId} topic={topic} now={now} showCategory onPress={() => router.push({ pathname: '/catalog/forum-topic', params: { topicId: topic.topicId } })} />
            ))}
          </View>
        )
      ) : null}

      <Popover visible={at !== null} anchor={at} onClose={() => setAt(null)}>
        {LIKED_FILTERS.map((item, index) => (
          <PopoverItem
            key={item.value}
            first={index === 0}
            title={item.label}
            selected={filter === item.value}
            onPress={() => {
              setAt(null);
              setFilter(item.value);
            }}
          />
        ))}
      </Popover>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  filter: { width: 44, height: 44, alignItems: 'flex-end', justifyContent: 'center' },
  dot: { position: 'absolute', top: 8, right: -3, width: 7, height: 7, borderRadius: 4 },
});
