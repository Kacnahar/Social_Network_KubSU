import { can } from '@app/shared';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { CategoryTile } from '../../features/forum/CategoryTile';
import { useGuestInvite } from '../../features/forum/GuestInvite';
import { TopicRow } from '../../features/forum/TopicRow';
import { FORUM_CATEGORIES, hasNew, markVisited, popularToday, searchTopics, topicCount, useTopics, type ForumCategory } from '../../features/forum/forum';
import { useSignedIn } from '../../lib/session';
import { ListScreen } from '../../ui/components';
import { PlusButton } from '../../ui/PlusButton';
import { ScreenBar } from '../../ui/ScreenBar';
import { SearchField } from '../../ui/SearchField';
import { type, useColors } from '../../ui/theme';

// Форум (на тестовых данных): шапка, поиск по всем темам, плитки разделов и «Популярное сегодня».
// Гость только смотрит: на «+» ему показывается приглашение зарегистрироваться
export default function ForumScreen() {
  const router = useRouter();
  const colors = useColors();
  const { account } = useSignedIn();
  const topics = useTopics();
  const invite = useGuestInvite();
  const [query, setQuery] = useState('');
  const [now] = useState(() => new Date());
  const canPublish = can(account.role, 'publish');
  const searching = query.trim() !== '';
  const found = searching ? searchTopics(topics, query) : [];
  const popular = popularToday(topics, now);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/catalog'));
  const openTopic = (topicId: string) => router.push({ pathname: '/catalog/forum-topic', params: { topicId } });
  const openSection = (category: ForumCategory) => {
    router.push({ pathname: '/catalog/forum-section', params: { category } });
    // Точка «есть новое» гаснет, когда раздел открыт (после выезда экрана)
    setTimeout(() => markVisited(category), 400);
  };

  return (
    <ListScreen>
      <ScreenBar title="Форум" onBack={back} right={<PlusButton label="Создать тему" onPress={() => (canPublish ? router.push('/catalog/forum-new') : invite.ask())} />} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Поиск по форуму" />
        {searching ? (
          found.length === 0 ? (
            <Text style={[type.body, styles.empty, { color: colors.muted }]}>Ничего не нашлось. Попробуйте другие слова</Text>
          ) : (
            <View>
              {found.map((topic) => (
                <TopicRow key={topic.topicId} topic={topic} now={now} showCategory onPress={() => openTopic(topic.topicId)} />
              ))}
            </View>
          )
        ) : (
          <>
            <View style={styles.grid}>
              {FORUM_CATEGORIES.map((item) => (
                <CategoryTile key={item.value} category={item.value} count={topicCount(topics, item.value)} fresh={hasNew(topics, item.value, now)} onPress={() => openSection(item.value)} />
              ))}
            </View>
            {popular.length > 0 ? (
              <View style={styles.popular}>
                <Text accessibilityRole="header" style={[type.headline, { color: colors.text }]}>
                  Популярное сегодня
                </Text>
                <View>
                  {popular.map((topic) => (
                    <TopicRow key={topic.topicId} topic={topic} now={now} showCategory onPress={() => openTopic(topic.topicId)} />
                  ))}
                </View>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
      {invite.dialog}
    </ListScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 16, paddingTop: 4, paddingBottom: 32 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  popular: { gap: 4, paddingTop: 8 },
  empty: { textAlign: 'center', paddingVertical: 40 },
});
