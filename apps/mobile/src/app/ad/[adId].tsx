import { useLocalSearchParams, useRouter } from 'expo-router';
import { AdDetailScreen } from '../../features/ads/detail/AdDetailScreen';
import { useAd } from '../../features/ads/store';
import { ActivityIndicator } from 'react-native';
import { Body, Button, Screen, Title } from '../../ui/components';
import { useColors } from '../../ui/theme';
import { t } from '../../i18n';

// Страница объявления (открывается по нажатию на карточку): Вещь, Жильё, Услуга или Вакансия — см. features/ads/detail
export default function AdScreen() {
  const router = useRouter();
  const { adId } = useLocalSearchParams<{ adId: string }>();
  const colors = useColors();
  const { ad, missing, error } = useAd(adId);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/catalog'));

  // Пока объявление едет с сервера
  if (!ad && !missing && !error) {
    return (
      <Screen>
        <ActivityIndicator color={colors.muted} />
      </Screen>
    );
  }
  if (!ad) {
    return (
      <Screen>
        <Title>{t('ads.notFound.title')}</Title>
        <Body muted>{error ?? t('ads.notFound.text')}</Body>
        <Button title={t('ads.notFound.toCatalog')} onPress={back} />
      </Screen>
    );
  }
  return <AdDetailScreen ad={ad} onBack={back} />;
}
