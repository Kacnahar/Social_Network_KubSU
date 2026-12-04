import { can } from '@app/shared';
import { Redirect, useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryTile } from '../../features/ads/CategoryTile';
import { BriefcaseGlyph, HomeGlyph, TagGlyph, ToolsGlyph } from '../../features/catalog/CatalogIcons';
import { useSignedIn } from '../../lib/session';
import { Title } from '../../ui/components';
import { ScreenBar } from '../../ui/ScreenBar';
import { useColors } from '../../ui/theme';
import { t } from '../../i18n';

const THICK = 2.2;

// Четыре категории нового объявления; у каждой свой экран формы
const CHOICES: readonly { key: 'sell' | 'rent' | 'services' | 'jobs'; title: string; caption: string; href: Href; icon: (color: string) => React.ReactNode }[] = [
  { key: 'sell', get title() { return t('ads.newTitle.sell'); }, get caption() { return t('ads.chooser.sellCaption'); }, href: '/ad/new-sell', icon: (color) => <TagGlyph color={color} size={40} weight={THICK} /> },
  { key: 'rent', get title() { return t('ads.newTitle.rent'); }, get caption() { return t('ads.chooser.rentCaption'); }, href: '/ad/new-rent', icon: (color) => <HomeGlyph color={color} size={40} weight={THICK} /> },
  { key: 'services', get title() { return t('ads.newTitle.services'); }, get caption() { return t('ads.chooser.servicesCaption'); }, href: '/ad/new-service', icon: (color) => <ToolsGlyph color={color} size={40} weight={THICK} /> },
  { key: 'jobs', get title() { return t('ads.newTitle.jobs'); }, get caption() { return t('ads.chooser.jobsCaption'); }, href: '/ad/new-job', icon: (color) => <BriefcaseGlyph color={color} size={40} weight={THICK} /> },
];

// «Новое объявление»: сначала выбор категории, потом её форма. Если категория уже известна (фильтр в «Объявлениях»,
// быстрая кнопка «Продать»), выбор пропускаем. Гостю экран недоступен
export default function NewAdChooser() {
  const router = useRouter();
  const colors = useColors();
  const { account } = useSignedIn();
  const params = useLocalSearchParams<{ category?: string }>();
  if (!can(account.role, 'publish')) return <Redirect href="/catalog" />;

  const known = CHOICES.find((item) => item.key === params.category);
  if (known) return <Redirect href={known.href} />;

  const back = () => (router.canGoBack() ? router.back() : router.replace('/catalog'));

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.fill}>
        <View style={styles.column}>
          <ScreenBar title={t('ads.sections.ads.newTitle')} onBack={back} />
          <Title>{t('ads.chooser.title')}</Title>
          <View style={styles.grid}>
            {CHOICES.map((choice, index) => (
              <CategoryTile key={choice.key} index={index} title={choice.title} caption={choice.caption} icon={choice.icon} onPress={() => router.push(choice.href)} />
            ))}
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20, gap: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
