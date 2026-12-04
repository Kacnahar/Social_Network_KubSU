import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AdRow } from '../../features/ads/AdItem';
import { filterByCategory, type Ad } from '../../features/ads/ads';
import { useAds } from '../../features/ads/store';
import { ChatGlyph, TagGlyph, TicketGlyph } from '../../features/catalog/CatalogIcons';
import { SectionRow } from '../../features/catalog/SectionRow';
import { EventRow } from '../../features/events/EventRow';
import { EVENTS, upcoming } from '../../features/events/events';
import { filterTopics } from '../../features/forum/forum';
import { useTopics } from '../../features/forum/store';
import { TopicRow } from '../../features/forum/TopicRow';
import { t } from '../../i18n';
import { Screen, Title } from '../../ui/components';
import { SearchField } from '../../ui/SearchField';
import { type, useColors } from '../../ui/theme';

// Вкладка «Каталог» (у всех ролей): заголовок, поиск по всем разделам и три карточки — Объявления, Форум, Афиша.
// Пока что-то введено в поиск — вместо карточек найденное. Прежний насыщенный вид — в features/catalog/FullCatalogHome.tsx
export default function CatalogScreen() {
  const router = useRouter();
  const colors = useColors();
  const ads = useAds();
  const topics = useTopics();
  const [query, setQuery] = useState('');
  const [now] = useState(() => new Date());
  const searching = query.trim() !== '';

  const adsFound = searching ? filterByCategory(ads, null, query) : [];
  const topicsFound = searching ? filterTopics(topics, null, query) : [];
  const eventsFound = searching ? upcoming(EVENTS, now).filter((event) => `${event.title} ${event.place} ${event.description}`.toLowerCase().includes(query.trim().toLowerCase())) : [];
  const nothing = adsFound.length + topicsFound.length + eventsFound.length === 0;
  const openAd = (ad: Ad) => router.push({ pathname: '/ad/[adId]', params: { adId: ad.adId } });

  return (
    <Screen align="top">
      <Title>{t('catalog.title')}</Title>
      <SearchField value={query} onChangeText={setQuery} placeholder={t('catalog.searchAll')} />

      {searching ? (
        nothing ? (
          <Text style={[type.body, styles.empty, { color: colors.muted }]}>{t('catalog.nothingFound')}</Text>
        ) : (
          <View style={styles.results}>
            {adsFound.length > 0 ? <Text style={[type.headline, { color: colors.text }]}>{t('catalog.sections.ads')}</Text> : null}
            {adsFound.map((ad) => (
              <AdRow key={ad.adId} ad={ad} now={now} showSection onPress={() => openAd(ad)} />
            ))}
            {topicsFound.length > 0 ? <Text style={[type.headline, { color: colors.text }]}>{t('catalog.sections.forum')}</Text> : null}
            {topicsFound.map((topic) => (
              <TopicRow key={topic.topicId} topic={topic} now={now} onPress={() => router.push('/catalog/forum')} />
            ))}
            {eventsFound.length > 0 ? <Text style={[type.headline, { color: colors.text }]}>{t('catalog.sections.events')}</Text> : null}
            {eventsFound.map((event) => (
              <EventRow key={event.eventId} event={event} onPress={() => router.push('/catalog/events')} />
            ))}
          </View>
        )
      ) : (
        <View style={styles.cards}>
          <SectionRow index={0} title={t('catalog.sections.ads')} caption={t('catalog.sections.adsCaption')} icon={(color) => <TagGlyph color={color} size={24} />} onPress={() => router.push({ pathname: '/catalog/[section]', params: { section: 'ads' } })} />
          <SectionRow index={1} title={t('catalog.sections.forum')} caption={t('catalog.sections.forumCaption')} icon={(color) => <ChatGlyph color={color} size={24} />} onPress={() => router.push('/catalog/forum')} />
          <SectionRow index={2} title={t('catalog.sections.events')} caption={t('catalog.sections.eventsCaption')} icon={(color) => <TicketGlyph color={color} size={24} />} onPress={() => router.push('/catalog/events')} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  cards: { gap: 12 },
  results: { gap: 4 },
  empty: { textAlign: 'center', paddingVertical: 36 },
});
